import { useState } from 'react'
import { useAiStore } from '../store/aiStore'

export function AiSettingsForm() {
  const settings = useAiStore((s) => s.settings)
  const updateSettings = useAiStore((s) => s.updateSettings)
  const setSettingsOpen = useAiStore((s) => s.setSettingsOpen)

  const [apiKey, setApiKey] = useState(settings.apiKey)
  const [baseUrl, setBaseUrl] = useState(settings.baseUrl)
  const [model, setModel] = useState(settings.model)

  const save = () => {
    updateSettings({ apiKey, baseUrl, model })
    if (apiKey.trim()) setSettingsOpen(false)
  }

  return (
    <div className="space-y-3 border-b border-surface-border px-4 py-3" data-testid="ai-settings">
      <p className="text-[11px] leading-relaxed text-ink-faint">
        OpenAI-compatible Chat Completions. Works with OpenAI, xAI/Grok, OpenRouter, and
        local proxies. Your key stays in this browser only.
      </p>
      <label className="block">
        <span className="mb-1 block text-[11px] font-medium text-ink-dim">Base URL</span>
        <input
          type="url"
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          placeholder="https://api.openai.com/v1"
          className="w-full rounded-md bg-surface-raised px-2.5 py-1.5 text-xs text-ink outline-none ring-1 ring-surface-border focus:ring-accent-violet"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-[11px] font-medium text-ink-dim">API key</span>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="sk-…"
          autoComplete="off"
          className="w-full rounded-md bg-surface-raised px-2.5 py-1.5 text-xs text-ink outline-none ring-1 ring-surface-border focus:ring-accent-violet"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-[11px] font-medium text-ink-dim">Model</span>
        <input
          type="text"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          placeholder="gpt-4o-mini"
          className="w-full rounded-md bg-surface-raised px-2.5 py-1.5 text-xs text-ink outline-none ring-1 ring-surface-border focus:ring-accent-violet"
        />
      </label>
      <button
        type="button"
        onClick={save}
        className="w-full rounded-md bg-accent-violet/20 px-3 py-1.5 text-xs font-medium text-accent-violet ring-1 ring-accent-violet/40 hover:bg-accent-violet/30"
      >
        Save settings
      </button>
    </div>
  )
}
