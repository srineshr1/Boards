/**
 * Framework-agnostic AI proxy + guardrails.
 *
 * This module holds NO framework dependencies and NO Node globals so it can be
 * imported by:
 *   - the Vite dev-server middleware (local dev), and
 *   - the Firebase Function (production).
 *
 * It is the single enforcement point that keeps the upstream API key on the
 * server and bounds how many tokens can ever be spent:
 *   - origin allowlist (only your site may call it in prod)
 *   - per-IP daily prompt cap  (the "3-4 prompts" limit)
 *   - global daily prompt cap  (hard ceiling across everyone)
 *   - per-IP + global daily request backstop (covers tool-call rounds/abuse)
 *   - input size caps (body size, message count, per-message length)
 *   - server-pinned cheap model + capped max_tokens
 *
 * NOTE: rate-limit state is in-memory. That is exact for local dev and for a
 * single-instance function (set maxInstances: 1). For multi-instance scale,
 * back the counters with Firestore/Redis.
 */

export interface AiProxyConfig {
  apiKey: string
  model: string
  upstreamUrl: string
  /** Exact allowed origins, e.g. ["https://your-app.web.app"]. Empty = allow any (dev). */
  allowedOrigins: string[]
  perIpDailyPrompts: number
  globalDailyPrompts: number
  perIpDailyRequests: number
  globalDailyRequests: number
  maxBodyChars: number
  maxMessages: number
  maxCharsPerMessage: number
  maxOutputTokens: number
  temperature: number
  /** Auto-retry short-window (per-minute/second) upstream rate limits. */
  maxRetries: number
  retryMaxWaitMs: number
  /** Reasoning effort for reasoning models (gpt-oss): low|medium|high. */
  reasoningEffort: string
  /** Testing kill-switch: when true, skip per-IP/global daily caps. Dev only. */
  disableRateLimits: boolean
}

export const DEFAULT_LIMITS = {
  perIpDailyPrompts: 4,
  globalDailyPrompts: 150,
  perIpDailyRequests: 40,
  globalDailyRequests: 800,
  maxBodyChars: 32 * 1024,
  maxMessages: 30,
  maxCharsPerMessage: 6000,
  // High enough that a full diagram's tool-call JSON (plus a little reasoning)
  // never gets truncated — truncation makes the upstream reject the tool call.
  maxOutputTokens: 2048,
  temperature: 0.3,
  maxRetries: 2,
  retryMaxWaitMs: 8000,
} as const

/** Minimal fetch shape so we depend on neither DOM nor Node fetch typings. */
export type FetchLike = (
  url: string,
  init: { method: string; headers: Record<string, string>; body: string },
) => Promise<{ status: number; json: () => Promise<unknown> }>

export interface ProxyDeps {
  fetch: FetchLike
  now: () => number
  /** Optional sleep for retry backoff; defaults to setTimeout. */
  sleep?: (ms: number) => Promise<void>
}

export interface ProxyRequest {
  method: string
  origin?: string | null
  referer?: string | null
  ip: string
  rawBody: string
}

export interface ProxyResult {
  status: number
  headers: Record<string, string>
  body: unknown
}

type ProxyMessage = { role: string; content?: unknown }

const DAY_MS = 24 * 60 * 60 * 1000

/** In-memory per-day counter with a per-key tally and a global tally. */
class DailyCounter {
  private day = -1
  private perKey = new Map<string, number>()
  private global = 0
  constructor(private now: () => number) {}

  private roll() {
    const d = Math.floor(this.now() / DAY_MS)
    if (d !== this.day) {
      this.day = d
      this.perKey.clear()
      this.global = 0
    }
  }

  peek(key: string): { perKey: number; global: number } {
    this.roll()
    return { perKey: this.perKey.get(key) ?? 0, global: this.global }
  }

  incr(key: string) {
    this.roll()
    this.perKey.set(key, (this.perKey.get(key) ?? 0) + 1)
    this.global += 1
  }

  resetAt(): number {
    return (Math.floor(this.now() / DAY_MS) + 1) * DAY_MS
  }
}

export function configFromEnv(env: Record<string, string | undefined>): AiProxyConfig {
  const num = (v: string | undefined, d: number) => {
    const n = v != null && v !== '' ? Number(v) : NaN
    return Number.isFinite(n) ? n : d
  }
  const allowedOrigins = (env.AI_ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean)

  return {
    apiKey: env.GROQ_API_KEY ?? env.AI_API_KEY ?? '',
    model: env.AI_MODEL ?? 'llama-3.1-8b-instant',
    upstreamUrl: env.AI_UPSTREAM_URL ?? 'https://api.groq.com/openai/v1/chat/completions',
    allowedOrigins,
    perIpDailyPrompts: num(env.AI_PER_IP_DAILY_PROMPTS, DEFAULT_LIMITS.perIpDailyPrompts),
    globalDailyPrompts: num(env.AI_GLOBAL_DAILY_PROMPTS, DEFAULT_LIMITS.globalDailyPrompts),
    perIpDailyRequests: num(env.AI_PER_IP_DAILY_REQUESTS, DEFAULT_LIMITS.perIpDailyRequests),
    globalDailyRequests: num(env.AI_GLOBAL_DAILY_REQUESTS, DEFAULT_LIMITS.globalDailyRequests),
    maxBodyChars: num(env.AI_MAX_BODY_CHARS, DEFAULT_LIMITS.maxBodyChars),
    maxMessages: num(env.AI_MAX_MESSAGES, DEFAULT_LIMITS.maxMessages),
    maxCharsPerMessage: num(env.AI_MAX_CHARS_PER_MESSAGE, DEFAULT_LIMITS.maxCharsPerMessage),
    maxOutputTokens: num(env.AI_MAX_OUTPUT_TOKENS, DEFAULT_LIMITS.maxOutputTokens),
    temperature: num(env.AI_TEMPERATURE, DEFAULT_LIMITS.temperature),
    maxRetries: num(env.AI_MAX_RETRIES, DEFAULT_LIMITS.maxRetries),
    retryMaxWaitMs: num(env.AI_RETRY_MAX_WAIT_MS, DEFAULT_LIMITS.retryMaxWaitMs),
    reasoningEffort: env.AI_REASONING_EFFORT ?? 'low',
    disableRateLimits: /^(1|true|yes)$/i.test(env.AI_DISABLE_RATE_LIMITS ?? ''),
  }
}

function corsHeaders(origin: string | undefined, config: AiProxyConfig): Record<string, string> {
  const allowAny = config.allowedOrigins.length === 0
  const allowOrigin = allowAny
    ? '*'
    : origin && config.allowedOrigins.includes(origin)
      ? origin
      : config.allowedOrigins[0]
  return {
    'access-control-allow-origin': allowOrigin,
    vary: 'Origin',
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'Content-Type, Authorization',
    'access-control-max-age': '86400',
    'access-control-expose-headers': 'X-AI-Prompts-Remaining, X-AI-Prompts-Reset',
  }
}

function originAllowed(req: ProxyRequest, config: AiProxyConfig): boolean {
  if (config.allowedOrigins.length === 0) return true
  if (req.origin && config.allowedOrigins.includes(req.origin)) return true
  if (req.referer && config.allowedOrigins.some((o) => req.referer!.startsWith(o))) return true
  return false
}

type Validation =
  | { ok: true; messages: ProxyMessage[]; tools?: unknown; tool_choice?: unknown }
  | { ok: false; error: string }

function validatePayload(body: unknown, config: AiProxyConfig): Validation {
  if (typeof body !== 'object' || body === null) {
    return { ok: false, error: 'Body must be a JSON object.' }
  }
  const b = body as Record<string, unknown>
  const messages = b.messages
  if (!Array.isArray(messages) || messages.length === 0) {
    return { ok: false, error: '`messages` must be a non-empty array.' }
  }
  if (messages.length > config.maxMessages) {
    return { ok: false, error: `Too many messages (max ${config.maxMessages}).` }
  }
  const roles = new Set(['system', 'user', 'assistant', 'tool'])
  for (const m of messages) {
    if (typeof m !== 'object' || m === null) {
      return { ok: false, error: 'Each message must be an object.' }
    }
    const mm = m as Record<string, unknown>
    if (typeof mm.role !== 'string' || !roles.has(mm.role)) {
      return { ok: false, error: 'Invalid message role.' }
    }
    if (typeof mm.content === 'string' && mm.content.length > config.maxCharsPerMessage) {
      return { ok: false, error: `A message exceeds the ${config.maxCharsPerMessage} char limit.` }
    }
  }
  return {
    ok: true,
    messages: messages as ProxyMessage[],
    tools: b.tools,
    tool_choice: b.tool_choice,
  }
}

function extractUpstreamMessage(body: unknown): string {
  const b = body as { error?: { message?: unknown }; message?: unknown } | null
  if (b && typeof b === 'object') {
    if (b.error && typeof b.error === 'object' && typeof b.error.message === 'string') {
      return b.error.message
    }
    if (typeof b.message === 'string') return b.message
  }
  return ''
}

/** Parse an upstream "please try again in X ms/s" hint into milliseconds. */
function parseRetryDelayMs(body: unknown): number | null {
  const m = extractUpstreamMessage(body).match(/try again in\s+([\d.]+)\s*(ms|s)\b/i)
  if (!m) return null
  const value = parseFloat(m[1])
  if (!Number.isFinite(value)) return null
  return m[2].toLowerCase() === 's' ? Math.ceil(value * 1000) : Math.ceil(value)
}

/** True for short-window rate limits (per-minute/second) that a brief retry can clear. */
function isTransientRateLimit(body: unknown): boolean {
  const msg = extractUpstreamMessage(body).toLowerCase()
  if (!msg.includes('rate limit')) return false
  if (/per day|requests per day|tokens per day|\brpd\b|\btpd\b/.test(msg)) return false
  return /per minute|per second|\btpm\b|\brpm\b|try again in/.test(msg)
}

export function createAiProxy(config: AiProxyConfig, deps: ProxyDeps) {
  const prompts = new DailyCounter(deps.now)
  const requests = new DailyCounter(deps.now)
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)))

  const promptHeaders = (remaining: number): Record<string, string> => ({
    'x-ai-prompts-remaining': String(Math.max(0, remaining)),
    'x-ai-prompts-reset': String(prompts.resetAt()),
  })

  async function handle(req: ProxyRequest): Promise<ProxyResult> {
    const cors = corsHeaders(req.origin ?? undefined, config)
    const json = (
      status: number,
      body: unknown,
      extra?: Record<string, string>,
    ): ProxyResult => ({
      status,
      headers: { 'content-type': 'application/json', ...cors, ...(extra ?? {}) },
      body,
    })

    if (req.method === 'OPTIONS') return { status: 204, headers: cors, body: null }
    if (req.method !== 'POST') return json(405, { error: { message: 'Method not allowed.' } })
    if (!config.apiKey) {
      return json(500, { error: { message: 'AI is not configured on the server.' } })
    }
    if (!originAllowed(req, config)) {
      return json(403, { error: { message: 'Origin not allowed.' } })
    }
    if (req.rawBody.length > config.maxBodyChars) {
      return json(413, { error: { message: 'Request too large.' } })
    }

    let parsed: unknown
    try {
      parsed = JSON.parse(req.rawBody || '{}')
    } catch {
      return json(400, { error: { message: 'Invalid JSON body.' } })
    }

    const v = validatePayload(parsed, config)
    if (!v.ok) return json(400, { error: { message: v.error } })

    const isNewUserTurn = v.messages[v.messages.length - 1]?.role === 'user'

    // Rate limits (skippable via AI_DISABLE_RATE_LIMITS for local testing).
    let remaining = config.perIpDailyPrompts
    if (!config.disableRateLimits) {
      // Backstop across all upstream calls (tool-call rounds + raw abuse).
      const reqPeek = requests.peek(req.ip)
      if (
        reqPeek.perKey >= config.perIpDailyRequests ||
        reqPeek.global >= config.globalDailyRequests
      ) {
        const retry = Math.max(1, Math.ceil((requests.resetAt() - deps.now()) / 1000))
        return json(429, { error: { message: 'Too many requests. Try again later.' } }, {
          'retry-after': String(retry),
        })
      }

      // Prompt budget — only fresh user turns count (tool-round continuations do not).
      if (isNewUserTurn) {
        const pPeek = prompts.peek(req.ip)
        if (
          pPeek.perKey >= config.perIpDailyPrompts ||
          pPeek.global >= config.globalDailyPrompts
        ) {
          return json(
            429,
            {
              error: {
                message: `Daily prompt limit reached (${config.perIpDailyPrompts} per day). Resets tomorrow.`,
              },
            },
            promptHeaders(0),
          )
        }
      }

      // Count before calling upstream so retries/races cannot exceed the budget.
      requests.incr(req.ip)
      if (isNewUserTurn) prompts.incr(req.ip)
      remaining = config.perIpDailyPrompts - prompts.peek(req.ip).perKey
    }

    const payload = {
      model: config.model, // server-pinned; client value is ignored
      messages: v.messages,
      ...(v.tools ? { tools: v.tools } : {}),
      ...(v.tool_choice !== undefined ? { tool_choice: v.tool_choice } : {}),
      // Reasoning models (gpt-oss) spend completion tokens on a reasoning trace;
      // keep it short so the tool-call JSON isn't truncated. Only sent for
      // models that support it to avoid upstream 400s on other models.
      ...(/gpt-oss/i.test(config.model)
        ? { reasoning_effort: config.reasoningEffort }
        : {}),
      max_tokens: config.maxOutputTokens,
      temperature: config.temperature,
      stream: false,
    }

    const callUpstream = async (): Promise<{ status: number; body: unknown }> => {
      const res = await deps.fetch(config.upstreamUrl, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify(payload),
      })
      let body: unknown
      try {
        body = await res.json()
      } catch {
        body = { error: { message: `Upstream returned a non-JSON response (HTTP ${res.status}).` } }
      }
      return { status: res.status, body }
    }

    try {
      let result = await callUpstream()
      let attempt = 0
      // Auto-retry short-window (per-minute/second) rate limits. The upstream
      // tells us how long to wait; the wait is bounded so we never hang.
      while (
        result.status === 429 &&
        attempt < config.maxRetries &&
        isTransientRateLimit(result.body)
      ) {
        const delay = parseRetryDelayMs(result.body) ?? 1000
        if (delay > config.retryMaxWaitMs) break
        await sleep(Math.min(delay + 250, config.retryMaxWaitMs))
        attempt += 1
        result = await callUpstream()
      }
      return json(result.status, result.body, promptHeaders(remaining))
    } catch {
      return json(502, { error: { message: 'Upstream request failed.' } }, promptHeaders(remaining))
    }
  }

  return { handle }
}
