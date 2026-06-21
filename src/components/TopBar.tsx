import { useState } from 'react'
import { FilesIcon } from './icons'

interface TopBarProps {
  title: string
  onTitleChange?: (title: string) => void
  onOpenDiagrams?: () => void
  rightSlot?: React.ReactNode
}

/**
 * Top application bar: editable diagram title with a star, a Share button,
 * and a user avatar — mirroring the ClickUp whiteboard header.
 */
export function TopBar({ title, onTitleChange, onOpenDiagrams, rightSlot }: TopBarProps) {
  const [starred, setStarred] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(title)

  const commit = () => {
    setEditing(false)
    const next = draft.trim() || 'Untitled'
    setDraft(next)
    onTitleChange?.(next)
  }

  return (
    <header
      data-testid="top-bar"
      className="flex h-12 shrink-0 items-center justify-between border-b border-surface-border bg-surface px-3"
    >
      <div className="flex items-center gap-2">
        {onOpenDiagrams && (
          <button
            aria-label="My diagrams"
            title="My diagrams"
            onClick={onOpenDiagrams}
            className="flex h-7 w-7 items-center justify-center rounded-md text-ink-dim hover:bg-surface-raised hover:text-ink"
          >
            <FilesIcon width={17} height={17} />
          </button>
        )}
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-accent-blue via-accent-violet to-accent-pink text-[11px] font-bold text-white">
          B
        </div>
        {editing ? (
          <input
            autoFocus
            aria-label="Diagram title"
            className="rounded bg-surface-raised px-2 py-1 text-sm font-semibold text-ink outline-none ring-1 ring-accent-violet"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit()
              if (e.key === 'Escape') {
                setDraft(title)
                setEditing(false)
              }
            }}
          />
        ) : (
          <button
            className="rounded px-1.5 py-1 text-sm font-semibold text-ink hover:bg-surface-raised"
            onClick={() => {
              setDraft(title)
              setEditing(true)
            }}
          >
            {title}
          </button>
        )}
        <button
          aria-label={starred ? 'Unstar' : 'Star'}
          aria-pressed={starred}
          className="text-lg leading-none transition-colors"
          onClick={() => setStarred((s) => !s)}
          style={{ color: starred ? '#eab308' : '#62626f' }}
        >
          {starred ? '★' : '☆'}
        </button>
      </div>

      <div className="flex items-center gap-2">
        {rightSlot}
        <button className="flex items-center gap-1.5 rounded-md bg-surface-raised px-3 py-1.5 text-xs font-medium text-ink-dim ring-1 ring-surface-border hover:text-ink">
          <span aria-hidden>👥</span>
          Share
        </button>
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-accent-orange to-accent-pink text-xs font-bold text-white">
          R
        </div>
      </div>
    </header>
  )
}
