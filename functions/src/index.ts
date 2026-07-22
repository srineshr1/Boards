import { onRequest } from 'firebase-functions/v2/https'
import { defineSecret } from 'firebase-functions/params'
import { createAiProxy, configFromEnv, type FetchLike } from './aiProxy'

/**
 * Server-side AI proxy. The Groq key lives in a Firebase secret and is NEVER
 * shipped to the browser. All guardrails live in ./aiProxy (shared with dev).
 *
 * Set the key once with:
 *   firebase functions:secrets:set GROQ_API_KEY
 * Optionally lock down callers:
 *   firebase functions:config is not used; put non-secret vars in functions/.env
 *   e.g. AI_ALLOWED_ORIGINS=https://your-app.web.app,https://your-app.firebaseapp.com
 */
const GROQ_API_KEY = defineSecret('GROQ_API_KEY')

// Node 20 has a global fetch; wrap it to the minimal FetchLike shape.
const g = globalThis as unknown as { fetch: FetchLike }
const nodeFetch: FetchLike = (url, init) => g.fetch(url, init)

export const ai = onRequest(
  {
    region: 'us-central1',
    secrets: [GROQ_API_KEY],
    // Keep a single instance so the in-memory rate limiter is authoritative.
    maxInstances: 1,
    memory: '256MiB',
    // The proxy sets its own CORS headers.
    cors: false,
  },
  async (req, res) => {
    if (!req.path.endsWith('/chat/completions')) {
      res.status(404).json({ error: { message: 'Not found.' } })
      return
    }

    const env = { ...process.env, GROQ_API_KEY: GROQ_API_KEY.value() }
    const proxy = createAiProxy(configFromEnv(env), {
      fetch: nodeFetch,
      now: () => Date.now(),
    })

    const fwd = req.headers['x-forwarded-for']
    const ip =
      (Array.isArray(fwd) ? fwd[0] : fwd)?.toString().split(',')[0]?.trim() ||
      req.ip ||
      'unknown'
    const rawBody =
      req.rawBody instanceof Buffer ? req.rawBody.toString('utf8') : JSON.stringify(req.body ?? {})

    const result = await proxy.handle({
      method: req.method,
      origin: (req.headers.origin as string | undefined) ?? null,
      referer: (req.headers.referer as string | undefined) ?? null,
      ip,
      rawBody,
    })

    for (const [k, v] of Object.entries(result.headers)) res.setHeader(k, v)
    if (result.body == null) res.status(result.status).end()
    else res.status(result.status).send(result.body)
  },
)
