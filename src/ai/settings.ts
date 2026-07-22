import type { AiSettings } from './types'

/**
 * Managed mode. The API key is NOT held in the browser — requests go to a
 * server-side proxy that injects the key and enforces guardrails.
 *
 * The proxy base URL is configurable via VITE_AI_API_BASE:
 *   - dev / same-origin (Firebase Function): leave unset → "/api" (Vite proxy)
 *   - Cloudflare Worker: set VITE_AI_API_BASE to the Worker URL, e.g.
 *     https://boards-ai.<subdomain>.workers.dev
 * The agent appends "/chat/completions" to this base.
 */
export const MANAGED_MODEL = 'openai/gpt-oss-20b'

const ENV = ((import.meta as unknown as { env?: Record<string, unknown> }).env ?? {}) as Record<
  string,
  unknown
>

function apiBase(): string {
  const raw = typeof ENV.VITE_AI_API_BASE === 'string' ? ENV.VITE_AI_API_BASE.trim() : ''
  return raw ? raw.replace(/\/+$/, '') : '/api'
}

export const DEFAULT_AI_SETTINGS: AiSettings = {
  apiKey: '',
  baseUrl: apiBase(),
  model: MANAGED_MODEL,
}

export function loadAiSettings(): AiSettings {
  return { ...DEFAULT_AI_SETTINGS }
}

/** Kept for API compatibility; nothing is user-configurable in managed mode. */
export function saveAiSettings(_settings?: Partial<AiSettings>): AiSettings {
  return { ...DEFAULT_AI_SETTINGS }
}
