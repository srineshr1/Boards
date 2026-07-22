import { describe, it, expect } from 'vitest'
import {
  createAiProxy,
  configFromEnv,
  DEFAULT_LIMITS,
  type AiProxyConfig,
  type ProxyRequest,
} from './aiProxy'

function makeConfig(overrides: Partial<AiProxyConfig> = {}): AiProxyConfig {
  return {
    apiKey: 'server-secret-key',
    model: 'llama-3.1-8b-instant',
    upstreamUrl: 'https://upstream.test/v1/chat/completions',
    allowedOrigins: [],
    perIpDailyPrompts: 4,
    globalDailyPrompts: 150,
    perIpDailyRequests: 40,
    globalDailyRequests: 800,
    maxBodyChars: 32 * 1024,
    maxMessages: 30,
    maxCharsPerMessage: 6000,
    maxOutputTokens: 800,
    temperature: 0.3,
    maxRetries: 2,
    retryMaxWaitMs: 8000,
    reasoningEffort: 'low',
    disableRateLimits: false,
    ...overrides,
  }
}

interface FetchCall {
  url: string
  init: { method: string; headers: Record<string, string>; body: string }
}

function fakeFetch(responseBody: unknown = { choices: [{ message: { role: 'assistant', content: 'ok' } }] }, status = 200) {
  const calls: FetchCall[] = []
  const fn = async (url: string, init: FetchCall['init']) => {
    calls.push({ url, init })
    return { status, json: async () => responseBody }
  }
  return { fn, calls }
}

function post(body: unknown, extra: Partial<ProxyRequest> = {}): ProxyRequest {
  return {
    method: 'POST',
    ip: '1.2.3.4',
    rawBody: JSON.stringify(body),
    ...extra,
  }
}

const userTurn = { messages: [{ role: 'user', content: 'draw a class diagram' }] }
const toolTurn = {
  messages: [
    { role: 'user', content: 'draw' },
    { role: 'assistant', content: null },
    { role: 'tool', content: '{"ok":true}' },
  ],
}

describe('configFromEnv', () => {
  it('falls back to safe defaults and reads GROQ_API_KEY', () => {
    const c = configFromEnv({ GROQ_API_KEY: 'gsk_abc' })
    expect(c.apiKey).toBe('gsk_abc')
    expect(c.model).toBe('llama-3.1-8b-instant')
    expect(c.upstreamUrl).toContain('groq.com')
    expect(c.perIpDailyPrompts).toBe(DEFAULT_LIMITS.perIpDailyPrompts)
    expect(c.allowedOrigins).toEqual([])
  })

  it('parses overrides and origin allowlist', () => {
    const c = configFromEnv({
      GROQ_API_KEY: 'k',
      AI_MODEL: 'custom-model',
      AI_PER_IP_DAILY_PROMPTS: '2',
      AI_ALLOWED_ORIGINS: 'https://a.web.app, https://b.web.app/',
    })
    expect(c.model).toBe('custom-model')
    expect(c.perIpDailyPrompts).toBe(2)
    expect(c.allowedOrigins).toEqual(['https://a.web.app', 'https://b.web.app'])
  })
})

describe('createAiProxy — request gating', () => {
  const deps = () => ({ fetch: fakeFetch().fn, now: () => 0 })

  it('answers CORS preflight with 204', async () => {
    const proxy = createAiProxy(makeConfig(), deps())
    const res = await proxy.handle({ method: 'OPTIONS', ip: 'x', rawBody: '' })
    expect(res.status).toBe(204)
    expect(res.headers['access-control-allow-methods']).toContain('POST')
  })

  it('rejects non-POST', async () => {
    const proxy = createAiProxy(makeConfig(), deps())
    const res = await proxy.handle({ method: 'GET', ip: 'x', rawBody: '' })
    expect(res.status).toBe(405)
  })

  it('returns 500 when the server key is missing', async () => {
    const proxy = createAiProxy(makeConfig({ apiKey: '' }), deps())
    const res = await proxy.handle(post(userTurn))
    expect(res.status).toBe(500)
  })

  it('enforces the origin allowlist in prod', async () => {
    const config = makeConfig({ allowedOrigins: ['https://mine.web.app'] })
    const proxy = createAiProxy(config, deps())
    const blocked = await proxy.handle(post(userTurn, { origin: 'https://evil.example' }))
    expect(blocked.status).toBe(403)
    const allowed = await proxy.handle(post(userTurn, { origin: 'https://mine.web.app' }))
    expect(allowed.status).toBe(200)
  })

  it('rejects oversized bodies', async () => {
    const proxy = createAiProxy(makeConfig({ maxBodyChars: 50 }), deps())
    const res = await proxy.handle(post({ messages: [{ role: 'user', content: 'x'.repeat(200) }] }))
    expect(res.status).toBe(413)
  })

  it('rejects invalid payloads', async () => {
    const proxy = createAiProxy(makeConfig(), deps())
    expect((await proxy.handle(post({ messages: [] }))).status).toBe(400)
    expect((await proxy.handle(post({ messages: [{ role: 'root', content: 'hi' }] }))).status).toBe(400)
    expect(
      (await proxy.handle(post({ messages: [{ role: 'user', content: 'x'.repeat(7000) }] }))).status,
    ).toBe(400)
  })
})

describe('createAiProxy — upstream shaping', () => {
  it('pins the model, caps max_tokens, injects the server key, and passes tools', async () => {
    const f = fakeFetch()
    const config = makeConfig({ model: 'pinned-model', maxOutputTokens: 512, temperature: 0.1 })
    const proxy = createAiProxy(config, { fetch: f.fn, now: () => 0 })

    const res = await proxy.handle(
      post({
        model: 'gpt-4o-attacker-tried-this',
        messages: [{ role: 'user', content: 'hi' }],
        tools: [{ type: 'function', function: { name: 't' } }],
        tool_choice: 'auto',
        max_tokens: 999999,
      }),
    )

    expect(res.status).toBe(200)
    expect(f.calls).toHaveLength(1)
    expect(f.calls[0].url).toBe(config.upstreamUrl)
    expect(f.calls[0].init.headers.authorization).toBe('Bearer server-secret-key')

    const sent = JSON.parse(f.calls[0].init.body)
    expect(sent.model).toBe('pinned-model') // client model ignored
    expect(sent.max_tokens).toBe(512)
    expect(sent.temperature).toBe(0.1)
    expect(sent.stream).toBe(false)
    expect(sent.tools).toHaveLength(1)
    expect(res.headers['x-ai-prompts-remaining']).toBe('3') // 4 - 1
  })

  it('sends reasoning_effort only for gpt-oss models', async () => {
    const gpt = fakeFetch()
    await createAiProxy(makeConfig({ model: 'openai/gpt-oss-20b', reasoningEffort: 'low' }), {
      fetch: gpt.fn,
      now: () => 0,
    }).handle(post(userTurn))
    expect(JSON.parse(gpt.calls[0].init.body).reasoning_effort).toBe('low')

    const llama = fakeFetch()
    await createAiProxy(makeConfig({ model: 'llama-3.1-8b-instant' }), {
      fetch: llama.fn,
      now: () => 0,
    }).handle(post(userTurn))
    expect(JSON.parse(llama.calls[0].init.body).reasoning_effort).toBeUndefined()
  })
})

describe('createAiProxy — prompt + request budgets', () => {
  it('caps new user turns per IP and reports remaining', async () => {
    const config = makeConfig({ perIpDailyPrompts: 2 })
    const proxy = createAiProxy(config, { fetch: fakeFetch().fn, now: () => 0 })

    const r1 = await proxy.handle(post(userTurn))
    expect(r1.status).toBe(200)
    expect(r1.headers['x-ai-prompts-remaining']).toBe('1')

    const r2 = await proxy.handle(post(userTurn))
    expect(r2.status).toBe(200)
    expect(r2.headers['x-ai-prompts-remaining']).toBe('0')

    const r3 = await proxy.handle(post(userTurn))
    expect(r3.status).toBe(429)

    // A different IP still has its own budget.
    const other = await proxy.handle(post(userTurn, { ip: '9.9.9.9' }))
    expect(other.status).toBe(200)
  })

  it('does not charge the prompt budget for tool-call continuations', async () => {
    const config = makeConfig({ perIpDailyPrompts: 1 })
    const proxy = createAiProxy(config, { fetch: fakeFetch().fn, now: () => 0 })

    expect((await proxy.handle(post(userTurn))).status).toBe(200) // uses the 1 prompt
    expect((await proxy.handle(post(userTurn))).status).toBe(429) // 2nd user turn blocked
    // Tool-round continuation (last role = tool) is still allowed.
    expect((await proxy.handle(post(toolTurn))).status).toBe(200)
  })

  it('applies a global prompt ceiling across all IPs', async () => {
    const config = makeConfig({ perIpDailyPrompts: 100, globalDailyPrompts: 2 })
    const proxy = createAiProxy(config, { fetch: fakeFetch().fn, now: () => 0 })
    expect((await proxy.handle(post(userTurn, { ip: 'a' }))).status).toBe(200)
    expect((await proxy.handle(post(userTurn, { ip: 'b' }))).status).toBe(200)
    expect((await proxy.handle(post(userTurn, { ip: 'c' }))).status).toBe(429)
  })

  it('enforces a per-IP request backstop regardless of role', async () => {
    const config = makeConfig({ perIpDailyRequests: 2, perIpDailyPrompts: 100 })
    const proxy = createAiProxy(config, { fetch: fakeFetch().fn, now: () => 0 })
    expect((await proxy.handle(post(toolTurn))).status).toBe(200)
    expect((await proxy.handle(post(toolTurn))).status).toBe(200)
    expect((await proxy.handle(post(toolTurn))).status).toBe(429)
  })

  it('resets budgets after a day passes', async () => {
    const config = makeConfig({ perIpDailyPrompts: 1 })
    let t = 0
    const proxy = createAiProxy(config, { fetch: fakeFetch().fn, now: () => t })
    expect((await proxy.handle(post(userTurn))).status).toBe(200)
    expect((await proxy.handle(post(userTurn))).status).toBe(429)
    t += 24 * 60 * 60 * 1000 + 1000 // next day
    expect((await proxy.handle(post(userTurn))).status).toBe(200)
  })

  it('bypasses daily caps when disableRateLimits is set (testing)', async () => {
    const config = makeConfig({ perIpDailyPrompts: 1, disableRateLimits: true })
    const proxy = createAiProxy(config, { fetch: fakeFetch().fn, now: () => 0 })
    for (let i = 0; i < 5; i++) {
      expect((await proxy.handle(post(userTurn))).status).toBe(200)
    }
    // Input validation still applies even with limits disabled.
    expect((await proxy.handle(post({ messages: [] }))).status).toBe(400)
  })
})

describe('createAiProxy — upstream retry on transient rate limits', () => {
  function queuedFetch(responses: Array<{ status: number; body: unknown }>) {
    const calls = { count: 0 }
    const fn = async () => {
      const r = responses[Math.min(calls.count, responses.length - 1)]
      calls.count += 1
      return { status: r.status, json: async () => r.body }
    }
    return { fn, calls }
  }

  const tpm429 = {
    status: 429,
    body: {
      error: {
        message:
          'Rate limit reached for model `llama-3.1-8b-instant` on tokens per minute (TPM): Limit 6000, Used 3495, Requested 2603. Please try again in 980ms.',
      },
    },
  }
  const ok200 = {
    status: 200,
    body: { choices: [{ message: { role: 'assistant', content: 'ok' } }] },
  }
  const rpd429 = {
    status: 429,
    body: {
      error: {
        message:
          'Rate limit reached on requests per day (RPD): Limit 1000. Please try again in 3600s.',
      },
    },
  }

  it('retries a per-minute (TPM) 429 then succeeds', async () => {
    const q = queuedFetch([tpm429, ok200])
    const proxy = createAiProxy(makeConfig({ maxRetries: 2 }), {
      fetch: q.fn,
      now: () => 0,
      sleep: async () => {},
    })
    const res = await proxy.handle(post(userTurn))
    expect(res.status).toBe(200)
    expect(q.calls.count).toBe(2)
  })

  it('does not retry a per-day 429', async () => {
    const q = queuedFetch([rpd429, ok200])
    const proxy = createAiProxy(makeConfig({ maxRetries: 2 }), {
      fetch: q.fn,
      now: () => 0,
      sleep: async () => {},
    })
    const res = await proxy.handle(post(userTurn))
    expect(res.status).toBe(429)
    expect(q.calls.count).toBe(1)
  })

  it('gives up after maxRetries and returns the 429', async () => {
    const q = queuedFetch([tpm429, tpm429, tpm429, tpm429])
    const proxy = createAiProxy(makeConfig({ maxRetries: 1 }), {
      fetch: q.fn,
      now: () => 0,
      sleep: async () => {},
    })
    const res = await proxy.handle(post(userTurn))
    expect(res.status).toBe(429)
    expect(q.calls.count).toBe(2) // 1 initial + 1 retry
  })
})
