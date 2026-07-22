/**
 * Client-side daily prompt quota. This is a UX guard (shows "N left", disables
 * the input) and a courtesy limit — the authoritative enforcement lives in the
 * server proxy (functions/src/aiProxy.ts). Keep DAILY_PROMPT_LIMIT in sync with
 * AI_PER_IP_DAILY_PROMPTS on the server.
 *
 * Testing: set VITE_AI_DISABLE_LIMIT=true in .env to turn the limit off. This
 * is honored ONLY in dev (`import.meta.env.DEV`), so a production build can
 * never accidentally ship with the limit disabled. You can also set a custom
 * VITE_AI_DAILY_PROMPT_LIMIT number.
 */
const KEY = 'boards:ai:quota'

// Read Vite env without requiring vite/client types in this tsconfig.
const ENV = ((import.meta as unknown as { env?: Record<string, unknown> }).env ?? {}) as Record<
  string,
  unknown
>

function flag(v: unknown): boolean {
  const s = String(v ?? '').toLowerCase()
  return s === 'true' || s === '1' || s === 'yes'
}

const IS_DEV = ENV.DEV === true || ENV.DEV === 'true'
export const LIMIT_DISABLED = IS_DEV && flag(ENV.VITE_AI_DISABLE_LIMIT)

function configuredLimit(): number {
  const n = Number(ENV.VITE_AI_DAILY_PROMPT_LIMIT ?? 4)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 4
}

export const DAILY_PROMPT_LIMIT = LIMIT_DISABLED ? Number.POSITIVE_INFINITY : configuredLimit()

interface Quota {
  day: string
  used: number
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function read(): Quota {
  if (typeof localStorage === 'undefined') return { day: today(), used: 0 }
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const q = JSON.parse(raw) as Quota
      if (q && q.day === today() && typeof q.used === 'number') return q
    }
  } catch {
    /* ignore */
  }
  return { day: today(), used: 0 }
}

function write(q: Quota) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(KEY, JSON.stringify(q))
  } catch {
    /* ignore quota / private mode */
  }
}

export function getPromptsLeft(): number {
  if (LIMIT_DISABLED) return Number.POSITIVE_INFINITY
  return Math.max(0, DAILY_PROMPT_LIMIT - read().used)
}

export function consumePrompt(): number {
  if (LIMIT_DISABLED) return Number.POSITIVE_INFINITY
  const q = read()
  q.used += 1
  write(q)
  return Math.max(0, DAILY_PROMPT_LIMIT - q.used)
}

export function exhaustPrompts(): void {
  if (LIMIT_DISABLED) return
  write({ day: today(), used: DAILY_PROMPT_LIMIT })
}

/** Sync the local counter to a server-reported remaining value. */
export function syncPromptsRemaining(remaining: number): void {
  if (LIMIT_DISABLED || !Number.isFinite(DAILY_PROMPT_LIMIT)) return
  const clamped = Math.max(0, Math.min(DAILY_PROMPT_LIMIT, Math.floor(remaining)))
  write({ day: today(), used: DAILY_PROMPT_LIMIT - clamped })
}
