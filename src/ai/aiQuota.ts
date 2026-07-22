/**
 * Client-side daily prompt quota. This is a UX guard (shows "N left", disables
 * the input) and a courtesy limit — the authoritative enforcement lives in the
 * server proxy (functions/src/aiProxy.ts). Keep this in sync with
 * AI_PER_IP_DAILY_PROMPTS on the server.
 */
const KEY = 'boards:ai:quota'
export const DAILY_PROMPT_LIMIT = 4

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
  return Math.max(0, DAILY_PROMPT_LIMIT - read().used)
}

export function consumePrompt(): number {
  const q = read()
  q.used += 1
  write(q)
  return Math.max(0, DAILY_PROMPT_LIMIT - q.used)
}

export function exhaustPrompts(): void {
  write({ day: today(), used: DAILY_PROMPT_LIMIT })
}

/** Sync the local counter to a server-reported remaining value. */
export function syncPromptsRemaining(remaining: number): void {
  const clamped = Math.max(0, Math.min(DAILY_PROMPT_LIMIT, Math.floor(remaining)))
  write({ day: today(), used: DAILY_PROMPT_LIMIT - clamped })
}
