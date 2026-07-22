import type { AiSettings } from './types'

/**
 * Managed mode. The API key is NOT held in the browser — requests go to the
 * same-origin proxy at /api, which injects the key server-side and enforces
 * guardrails. These values are effectively constant; there is nothing for the
 * user to configure.
 */
export const MANAGED_MODEL = 'llama-3.3-70b-versatile'

export const DEFAULT_AI_SETTINGS: AiSettings = {
  apiKey: '',
  baseUrl: '/api',
  model: MANAGED_MODEL,
}

export function loadAiSettings(): AiSettings {
  return { ...DEFAULT_AI_SETTINGS }
}

/** Kept for API compatibility; nothing is user-configurable in managed mode. */
export function saveAiSettings(_settings?: Partial<AiSettings>): AiSettings {
  return { ...DEFAULT_AI_SETTINGS }
}
