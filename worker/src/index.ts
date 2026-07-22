import { createAiProxy, configFromEnv, type FetchLike } from '../../functions/src/aiProxy'

/** Worker environment (vars from wrangler.toml + the GROQ_API_KEY secret). */
export interface Env {
  GROQ_API_KEY: string
  AI_MODEL?: string
  AI_UPSTREAM_URL?: string
  AI_ALLOWED_ORIGINS?: string
  AI_PER_IP_DAILY_PROMPTS?: string
  AI_GLOBAL_DAILY_PROMPTS?: string
  AI_PER_IP_DAILY_REQUESTS?: string
  AI_GLOBAL_DAILY_REQUESTS?: string
  AI_MAX_OUTPUT_TOKENS?: string
  AI_REASONING_EFFORT?: string
}

// Reuse one proxy per isolate so the in-memory rate limiter persists across
// requests handled by the same isolate (best-effort on Workers).
let proxy: ReturnType<typeof createAiProxy> | null = null
let proxyKey = ''

const fetchLike: FetchLike = (url, init) =>
  fetch(url, init as RequestInit).then((r) => ({ status: r.status, json: () => r.json() }))

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    // Serve only the chat/completions endpoint (with or without an /api prefix).
    if (!url.pathname.endsWith('/chat/completions')) {
      return new Response(JSON.stringify({ error: { message: 'Not found.' } }), {
        status: 404,
        headers: { 'content-type': 'application/json' },
      })
    }

    const config = configFromEnv(env as unknown as Record<string, string | undefined>)
    if (!proxy || proxyKey !== config.apiKey) {
      proxy = createAiProxy(config, { fetch: fetchLike, now: () => Date.now() })
      proxyKey = config.apiKey
    }

    const ip =
      request.headers.get('cf-connecting-ip') ||
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      'unknown'
    const rawBody = request.method === 'POST' ? await request.text() : ''

    const result = await proxy.handle({
      method: request.method,
      origin: request.headers.get('origin'),
      referer: request.headers.get('referer'),
      ip,
      rawBody,
    })

    return new Response(result.body == null ? '' : JSON.stringify(result.body), {
      status: result.status,
      headers: result.headers as Record<string, string>,
    })
  },
}
