import { useAiStore } from '../store/aiStore'
import { MANAGED_MODEL } from '../ai/settings'

/**
 * Managed-mode status panel. No API key input — the key lives on the server
 * proxy. Shows the remaining daily prompt quota and the model in use.
 */
export function AiSettingsForm() {
  const promptsLeft = useAiStore((s) => s.promptsLeft)
  const promptLimit = useAiStore((s) => s.promptLimit)

  return (
    <div className="space-y-2 border-b border-white/10 px-4 py-3" data-testid="ai-settings">
      <p className="text-[11px] leading-relaxed text-ink-faint">
        AI is <span className="text-ink-dim">managed for you</span> — no API key needed.
        Requests run through a secured server proxy with daily limits.
      </p>
      <div className="flex items-center justify-between rounded-lg bg-surface-raised px-3 py-2 text-[11px] ring-1 ring-white/10">
        <span className="text-ink-dim">Prompts left today</span>
        <span className="tabular-nums text-ink" data-testid="ai-prompts-left">
          {Number.isFinite(promptLimit) ? `${promptsLeft} / ${promptLimit}` : 'Off (testing)'}
        </span>
      </div>
      <p className="text-[10px] text-ink-faint">
        Model: <span className="text-ink-dim">{MANAGED_MODEL}</span>
      </p>
    </div>
  )
}
