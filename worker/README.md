# Boards AI proxy — Cloudflare Worker

Keeps the Groq key server-side (Worker secret). The static site stays on
Firebase Hosting; the browser calls this Worker directly for `/chat/completions`.
Shares the guardrail logic in `../functions/src/aiProxy.ts`.

## Deploy

```bash
cd worker

# 1) Authenticate (once). Either:
npx wrangler@latest login                 # interactive browser login
#   …or set an API token (Workers Scripts:Edit):
#   export CLOUDFLARE_API_TOKEN=xxxxx

# 2) Store the Groq key as a secret (never committed)
npx wrangler@latest secret put GROQ_API_KEY   # paste the key

# 3) Deploy — prints the Worker URL
npx wrangler@latest deploy
#   → https://boards-ai.<your-subdomain>.workers.dev
```

## Point the site at the Worker, then deploy hosting

```bash
cd ..
VITE_AI_API_BASE=https://boards-ai.<your-subdomain>.workers.dev npm run build
firebase deploy --only hosting
```

Non-secret config (model, allowed origins, limits) lives in `wrangler.toml`.
Local `wrangler dev` reads the key from `.dev.vars` (copy `.dev.vars.example`).
