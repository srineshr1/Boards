import { SparklesIcon } from './icons'
import { cx } from './ui'

interface AiReopenPillProps {
  onClick: () => void
  /** Whether the AI window is currently open — reflects pressed/active state. */
  active?: boolean
}

/**
 * Floating AI affordance. Stays visible whether the window is open or closed so
 * it always acts as a toggle for the AI Diagram window. Icon-only to stay
 * unobtrusive; turns solid while the window is open.
 */
export function AiReopenPill({ onClick, active = false }: AiReopenPillProps) {
  return (
    <button
      type="button"
      data-testid="ai-reopen-pill"
      aria-label={active ? 'Close AI Diagram' : 'Open AI Diagram'}
      aria-pressed={active}
      title="AI Diagram"
      onClick={onClick}
      className={cx(
        'focus-ring pointer-events-auto absolute bottom-5 right-5 z-drawer flex h-11 w-11 items-center justify-center rounded-full border shadow-overlay backdrop-blur-md transition-transform duration-150 ease-out-soft hover:scale-105 active:scale-95',
        active
          ? 'border-accent-violet/40 bg-accent-violet text-white hover:bg-accent-violet/90'
          : 'border-white/10 bg-surface/95 text-accent-violet hover:bg-surface-raised',
      )}
    >
      <SparklesIcon width={20} height={20} />
    </button>
  )
}
