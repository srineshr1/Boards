import { defineConfig } from 'vitest/config'
import { loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { createAiProxy, configFromEnv, type FetchLike } from './functions/src/aiProxy'

/**
 * Dev-only AI proxy. Runs the SAME guardrail logic as the Firebase Function so
 * `npm run dev` is seamless: the browser calls /api/chat/completions and the
 * key stays server-side.
 *
 * IMPORTANT: the key is read from a NON-`VITE_` env var (GROQ_API_KEY), so Vite
 * never inlines it into the client bundle. Do not rename it to VITE_*.
 */
function aiProxyDevPlugin(env: Record<string, string | undefined>): Plugin {
  return {
    name: 'boards-ai-proxy-dev',
    configureServer(server) {
      const config = configFromEnv(env)
      const g = globalThis as unknown as { fetch: FetchLike }
      const proxy = createAiProxy(config, {
        fetch: (url, init) => g.fetch(url, init),
        now: () => Date.now(),
      })

      server.middlewares.use('/api/chat/completions', (req, res) => {
        const chunks: Buffer[] = []
        req.on('data', (c: Buffer) => chunks.push(c))
        req.on('end', () => {
          void (async () => {
            const rawBody = Buffer.concat(chunks).toString('utf8')
            const fwd = req.headers['x-forwarded-for']
            const ip =
              (Array.isArray(fwd) ? fwd[0] : fwd)?.toString().split(',')[0]?.trim() ||
              req.socket.remoteAddress ||
              'dev'
            const result = await proxy.handle({
              method: req.method || 'GET',
              origin: (req.headers.origin as string | undefined) ?? null,
              referer: (req.headers.referer as string | undefined) ?? null,
              ip,
              rawBody,
            })
            res.statusCode = result.status
            for (const [k, v] of Object.entries(result.headers)) res.setHeader(k, v)
            res.end(result.body == null ? '' : JSON.stringify(result.body))
          })()
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // '' prefix loads ALL vars (including non-VITE_ server secrets) for the dev
  // middleware only. Client code still only sees import.meta.env.VITE_* values.
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), aiProxyDevPlugin(env)],
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
      css: false,
    },
  }
})
