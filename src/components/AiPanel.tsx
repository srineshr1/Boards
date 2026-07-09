import { useEffect, useRef, useState } from 'react'
import { useAiStore } from '../store/aiStore'
import { AiSettingsForm } from './AiSettingsForm'
import { SparklesIcon } from './icons'

const EXAMPLES = [
  'Class diagram for a library: Book, Author, Loan, Member',
  'Use case diagram for an ATM system',
  'Class diagram for e-commerce: Customer, Order, OrderLine, Product, Payment',
]

interface AiPanelProps {
  open: boolean
  onClose: () => void
}

export function AiPanel({ open, onClose }: AiPanelProps) {
  const messages = useAiStore((s) => s.messages)
  const busy = useAiStore((s) => s.busy)
  const error = useAiStore((s) => s.error)
  const settings = useAiStore((s) => s.settings)
  const settingsOpen = useAiStore((s) => s.settingsOpen)
  const setSettingsOpen = useAiStore((s) => s.setSettingsOpen)
  const sendMessage = useAiStore((s) => s.sendMessage)
  const clearChat = useAiStore((s) => s.clearChat)

  const [draft, setDraft] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, busy])

  if (!open) return null

  const submit = async () => {
    const text = draft.trim()
    if (!text || busy) return
    setDraft('')
    await sendMessage(text)
  }

  const hasKey = Boolean(settings.apiKey.trim())

  return (
    <aside
      data-testid="ai-panel"
      className="absolute right-0 top-0 z-40 flex h-full w-[380px] max-w-full flex-col border-l border-surface-border bg-surface shadow-toolbar"
    >
      <div className="flex items-center justify-between border-b border-surface-border px-4 py-3">
        <div className="flex items-center gap-2">
          <SparklesIcon width={16} height={16} className="text-accent-violet" />
          <h2 className="text-sm font-semibold text-ink">AI Diagram</h2>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Settings"
            onClick={() => setSettingsOpen(!settingsOpen)}
            className="rounded px-2 py-1 text-[11px] text-ink-dim hover:bg-surface-raised hover:text-ink"
          >
            Settings
          </button>
          <button
            type="button"
            title="Clear chat"
            onClick={clearChat}
            className="rounded px-2 py-1 text-[11px] text-ink-dim hover:bg-surface-raised hover:text-ink"
          >
            Clear
          </button>
          <button
            type="button"
            aria-label="Close AI panel"
            onClick={onClose}
            className="rounded p-1 text-ink-dim hover:bg-surface-raised hover:text-ink"
          >
            ✕
          </button>
        </div>
      </div>

      {settingsOpen && <AiSettingsForm />}

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-xs leading-relaxed text-ink-dim">
              Describe a UML diagram and the agent will place nodes and relationships on the
              canvas using tools.
            </p>
            {!hasKey && (
              <p className="rounded-md bg-accent-orange/10 px-3 py-2 text-[11px] text-accent-orange ring-1 ring-accent-orange/30">
                Add an API key in Settings before sending.
              </p>
            )}
            <div className="space-y-1.5">
              <p className="text-[10px] font-medium uppercase tracking-wide text-ink-faint">
                Try
              </p>
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  disabled={busy || !hasKey}
                  onClick={() => sendMessage(ex)}
                  className="block w-full rounded-lg bg-surface-raised px-3 py-2 text-left text-[11px] leading-snug text-ink-dim ring-1 ring-surface-border hover:text-ink disabled:opacity-40"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => {
          if (m.role === 'tool') {
            return (
              <div
                key={m.id}
                className="flex justify-center"
              >
                <span className="rounded-full bg-surface-raised px-2.5 py-0.5 text-[10px] text-ink-faint ring-1 ring-surface-border">
                  {m.content}
                </span>
              </div>
            )
          }
          const isUser = m.role === 'user'
          return (
            <div
              key={m.id}
              className={['flex', isUser ? 'justify-end' : 'justify-start'].join(' ')}
            >
              <div
                className={[
                  'max-w-[90%] rounded-xl px-3 py-2 text-xs leading-relaxed',
                  isUser
                    ? 'bg-accent-violet/25 text-ink ring-1 ring-accent-violet/40'
                    : 'bg-surface-raised text-ink-dim ring-1 ring-surface-border',
                ].join(' ')}
              >
                {m.content}
              </div>
            </div>
          )
        })}

        {busy && (
          <div className="flex justify-start">
            <div className="rounded-xl bg-surface-raised px-3 py-2 text-xs text-ink-faint ring-1 ring-surface-border">
              Thinking…
            </div>
          </div>
        )}

        {error && !busy && (
          <p className="text-[11px] text-accent-pink">{error}</p>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="border-t border-surface-border p-3">
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            data-testid="ai-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                void submit()
              }
            }}
            rows={2}
            placeholder={
              hasKey ? 'Describe a diagram…' : 'Configure API key in Settings first'
            }
            disabled={busy || !hasKey}
            className="flex-1 resize-none rounded-lg bg-surface-raised px-3 py-2 text-xs text-ink outline-none ring-1 ring-surface-border placeholder:text-ink-faint focus:ring-accent-violet disabled:opacity-50"
          />
          <button
            type="button"
            data-testid="ai-send"
            onClick={() => void submit()}
            disabled={busy || !hasKey || !draft.trim()}
            className="self-end rounded-lg bg-accent-violet px-3 py-2 text-xs font-semibold text-white hover:bg-accent-violet/90 disabled:opacity-40"
          >
            Send
          </button>
        </div>
        <p className="mt-1.5 text-[10px] text-ink-faint">
          Enter to send · Shift+Enter for newline
        </p>
      </div>
    </aside>
  )
}
