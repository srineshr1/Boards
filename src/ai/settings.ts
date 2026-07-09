import type { AiSettings } from './types'

const KEY_API = 'boards:ai:apiKey'
const KEY_BASE = 'boards:ai:baseUrl'
const KEY_MODEL = 'boards:ai:model'

export const DEFAULT_AI_SETTINGS: AiSettings = {
  apiKey: '',
  baseUrl: 'https://api.openai.com/v1',
  model: 'gpt-4o-mini',
}

function read(key: string, fallback: string): string {
  if (typeof localStorage === 'undefined') return fallback
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: string) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(key, value)
  } catch {
    /* ignore quota / private mode */
  }
}

export function loadAiSettings(): AiSettings {
  return {
    apiKey: read(KEY_API, DEFAULT_AI_SETTINGS.apiKey),
    baseUrl: read(KEY_BASE, DEFAULT_AI_SETTINGS.baseUrl),
    model: read(KEY_MODEL, DEFAULT_AI_SETTINGS.model),
  }
}

export function saveAiSettings(settings: Partial<AiSettings>): AiSettings {
  const current = loadAiSettings()
  const next: AiSettings = {
    apiKey: settings.apiKey ?? current.apiKey,
    baseUrl: (settings.baseUrl ?? current.baseUrl).replace(/\/+$/, ''),
    model: settings.model ?? current.model,
  }
  write(KEY_API, next.apiKey)
  write(KEY_BASE, next.baseUrl)
  write(KEY_MODEL, next.model)
  return next
}
