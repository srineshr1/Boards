import { useEffect, useRef, useState } from 'react'
import { useAiStore } from '../store/aiStore'
import { AI_WINDOW_MIN_HEIGHT, AI_WINDOW_MIN_WIDTH } from '../ai/windowState'
import { useDraggableResizable, type Rect } from '../hooks/useDraggableResizable'
import { AiSettingsForm } from './AiSettingsForm'
import { CloseIcon, EraserIcon, SettingsIcon, SparklesIcon } from './icons'
import { DrawerHeader, IconButton } from './ui'

const EXAMPLES = [
  'Class diagram for a library: Book, Author, Loan, Member',
  'Use case diagram for an ATM system',
  'Class diagram for e-commerce: Customer, Order, OrderLine, Product, Payment',
]

const MARGIN = 12

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

interface AiPanelProps {
  open: boolean
  onClose: () => void
}

/**
 * Small floating AI window — draggable by its title bar, resizable from the
 * corner/edge handles, bounded to the viewport. Position/size persist via
 * the ai store (backed by localStorage).
 */
export function AiPanel({ open, onClose }: AiPanelProps) {
  const messages = useAiStore((s) => s.messages)
  const busy = useAiStore((s) => s.busy)
  const error = useAiStore((s) => s.error)
  const promptsLeft = useAiStore((s) => s.promptsLeft)
  const promptLimit = useAiStore((s) => s.promptLimit)
  const settingsOpen = useAiStore((s) => s.settingsOpen)
  const setSettingsOpen = useAiStore((s) => s.setSettingsOpen)
  const sendMessage = useAiStore((s) => s.sendMessage)
  const clearChat = useAiStore((s) => s.clearChat)
  const windowRect = useAiStore((s) => s.windowRect)
  const setWindowRect = useAiStore((s) => s.setWindowRect)

  const [draft, setDraft] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  /** Derive a viewport-relative default position/size the first time the window is shown. */
  const resolveInitialRect = (base: typeof windowRect): Rect => {
    const vw = typeof window === 'undefined' ? 1024 : window.innerWidth
    const vh = typeof window === 'undefined' ? 768 : window.innerHeight
    const width = clamp(base.width, AI_WINDOW_MIN_WIDTH, vw * 0.9)
    const height = clamp(base.height, AI_WINDOW_MIN_HEIGHT, vh * 0.9)
    const defaultX = vw - width - MARGIN * 2
    const defaultY = 64
    const x = base.x < 0 ? defaultX : clamp(base.x, MARGIN, Math.max(MARGIN, vw - width - MARGIN))
    const y = base.y < 0 ? defaultY : clamp(base.y, MARGIN, Math.max(MARGIN, vh - height - MARGIN))
    return { x, y, width, height }
  }

  const [rect, setRect] = useState<Rect>(() => resolveInitialRect(windowRect))
  const wasOpen = useRef(open)

  // Re-derive only on the closed→open transition — never resyncs from the
  // store afterwards, so a persistence write mid-drag can't fight the drag.
  useEffect(() => {
    if (open && !wasOpen.current) setRect(resolveInitialRect(windowRect))
    wasOpen.current = open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, busy])

  // Keep the window inside the viewport if the browser window resizes.
  useEffect(() => {
    const onResize = () => {
      setRect((r) => {
        const vw = window.innerWidth
        const vh = window.innerHeight
        const width = clamp(r.width, AI_WINDOW_MIN_WIDTH, vw * 0.9)
        const height = clamp(r.height, AI_WINDOW_MIN_HEIGHT, vh * 0.9)
        const x = clamp(r.x, MARGIN, Math.max(MARGIN, vw - width - MARGIN))
        const y = clamp(r.y, MARGIN, Math.max(MARGIN, vh - height - MARGIN))
        const next = { x, y, width, height }
        setWindowRect(next)
        return next
      })
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const { beginInteraction } = useDraggableResizable({
    rect,
    minWidth: AI_WINDOW_MIN_WIDTH,
    minHeight: AI_WINDOW_MIN_HEIGHT,
    onChange: setRect,
    onCommit: setWindowRect,
  })

  if (!open) return null

  const submit = async () => {
    const text = draft.trim()
    if (!text || busy) return
    setDraft('')
    await sendMessage(text)
  }

  return (
    <aside
      data-testid="ai-panel"
      role="dialog"
      aria-label="AI Diagram"
      className="absolute z-drawer flex flex-col overflow-hidden rounded-xl border border-white/10 bg-surface shadow-overlay animate-fade-in"
      style={{ left: rect.x, top: rect.y, width: rect.width, height: rect.height }}
    >
      <div
        data-testid="ai-panel-titlebar"
        className="cursor-grab select-none active:cursor-grabbing"
        onPointerDown={beginInteraction('move')}
      >
        <DrawerHeader
          icon={<SparklesIcon width={16} height={16} className="text-accent-violet" />}
          title="AI Diagram"
          actions={
            <>
              <IconButton
                label="Settings"
                size="sm"
                active={settingsOpen}
                tooltipSide="bottom"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setSettingsOpen(!settingsOpen)}
              >
                <SettingsIcon width={16} height={16} />
              </IconButton>
              <IconButton
                label="Clear chat"
                size="sm"
                tooltipSide="bottom"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={clearChat}
              >
                <EraserIcon width={16} height={16} />
              </IconButton>
              <IconButton
                label="Close AI panel"
                size="sm"
                tooltipSide="bottom"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={onClose}
              >
                <CloseIcon width={16} height={16} />
              </IconButton>
            </>
          }
        />
      </div>

      {settingsOpen && <AiSettingsForm />}

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-xs leading-relaxed text-ink-dim">
              Describe a UML diagram and the agent will place nodes and relationships on the
              canvas using tools.
            </p>
            {promptsLeft <= 0 ? (
              <p className="rounded-lg bg-accent-orange/10 px-3 py-2 text-[11px] text-accent-orange ring-1 ring-accent-orange/30">
                Daily limit reached ({promptLimit} prompts/day). Resets tomorrow.
              </p>
            ) : (
              <p className="text-[11px] text-ink-faint">
                {Number.isFinite(promptLimit)
                  ? `${promptsLeft} of ${promptLimit} free prompts left today.`
                  : 'Prompt limit disabled (testing mode).'}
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
                  disabled={busy || promptsLeft <= 0}
                  onClick={() => sendMessage(ex)}
                  className="focus-ring block w-full rounded-lg bg-surface-raised px-3 py-2 text-left text-[11px] leading-snug text-ink-dim ring-1 ring-white/10 transition-colors hover:text-ink hover:ring-white/20 disabled:opacity-40"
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
              <div key={m.id} className="flex justify-center">
                <span className="rounded-full bg-surface-raised px-2.5 py-0.5 text-[10px] text-ink-faint ring-1 ring-white/10">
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
                    : 'bg-surface-raised text-ink-dim ring-1 ring-white/10',
                ].join(' ')}
              >
                {m.content}
              </div>
            </div>
          )
        })}

        {busy && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-xl bg-surface-raised px-3 py-2 text-xs text-ink-faint ring-1 ring-white/10">
              <SparklesIcon width={14} height={14} className="animate-pulse text-accent-violet" />
              Thinking…
            </div>
          </div>
        )}

        {error && !busy && (
          <p className="rounded-lg bg-accent-pink/10 px-3 py-2 text-[11px] text-accent-pink ring-1 ring-accent-pink/30">
            {error}
          </p>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="border-t border-white/10 p-3">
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
              promptsLeft > 0 ? 'Describe a diagram…' : 'Daily limit reached — resets tomorrow'
            }
            disabled={busy || promptsLeft <= 0}
            className="focus-ring flex-1 resize-none rounded-lg bg-surface-raised px-3 py-2 text-xs text-ink outline-none ring-1 ring-white/10 transition-shadow placeholder:text-ink-faint focus:ring-accent-violet disabled:opacity-50"
          />
          <button
            type="button"
            data-testid="ai-send"
            onClick={() => void submit()}
            disabled={busy || promptsLeft <= 0 || !draft.trim()}
            className="focus-ring self-end rounded-lg bg-accent-violet px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-violet/90 disabled:opacity-40"
          >
            Send
          </button>
        </div>
        <p className="mt-1.5 flex items-center justify-between text-[10px] text-ink-faint">
          <span>Enter to send · Shift+Enter for newline</span>
          <span className="tabular-nums" data-testid="ai-prompts-left">
            {Number.isFinite(promptLimit) ? `${promptsLeft}/${promptLimit} left` : 'no limit'}
          </span>
        </p>
      </div>

      {/* Resize handles */}
      <div
        data-testid="ai-resize-e"
        className="absolute right-0 top-3 bottom-3 w-1.5 cursor-ew-resize"
        onPointerDown={beginInteraction('e')}
      />
      <div
        data-testid="ai-resize-w"
        className="absolute left-0 top-3 bottom-3 w-1.5 cursor-ew-resize"
        onPointerDown={beginInteraction('w')}
      />
      <div
        data-testid="ai-resize-s"
        className="absolute bottom-0 left-3 right-3 h-1.5 cursor-ns-resize"
        onPointerDown={beginInteraction('s')}
      />
      <div
        data-testid="ai-resize-se"
        className="absolute bottom-0 right-0 h-3.5 w-3.5 cursor-nwse-resize"
        onPointerDown={beginInteraction('se')}
      />
      <div
        data-testid="ai-resize-sw"
        className="absolute bottom-0 left-0 h-3.5 w-3.5 cursor-nesw-resize"
        onPointerDown={beginInteraction('sw')}
      />
    </aside>
  )
}
