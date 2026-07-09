import { useState } from 'react'
import { FilesIcon } from './icons'

interface TopBarProps {
  title: string
  onTitleChange?: (title: string) => void
  onOpenDiagrams?: () => void
  rightSlot?: React.ReactNode
}

/**
 * Excalidraw-style floating chrome: menu top-left, title + actions top-right.
 * No full-width bar — canvas is edge-to-edge.
 */
export function TopBar({ title, onTitleChange, onOpenDiagrams, rightSlot }: TopBarProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(title)

  const commit = () => {
    setEditing(false)
    const next = draft.trim() || 'Untitled'
    setDraft(next)
    onTitleChange?.(next)
  }

  return (
    <header data-testid="top-bar" className="pointer-events-none absolute inset-x-0 top-0 z-30">
      {/* Top-left menu */}
      <div className="pointer-events-auto absolute left-3 top-3">
        {onOpenDiagrams && (
          <button
            aria-label="My diagrams"
            title="My diagrams"
            onClick={onOpenDiagrams}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-surface/95 text-ink-dim shadow-toolbar backdrop-blur-md hover:bg-surface-raised hover:text-ink"
          >
            <FilesIcon width={18} height={18} />
          </button>
        )}
      </div>

      {/* Top-right actions */}
      <div className="pointer-events-auto absolute right-3 top-3 flex items-center gap-2">
        {editing ? (
          <input
            autoFocus
            aria-label="Diagram title"
            className="rounded-lg border border-white/10 bg-surface/95 px-2.5 py-1.5 text-sm text-ink outline-none ring-1 ring-brand/50 backdrop-blur-md"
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
            className="max-w-[12rem] truncate rounded-lg border border-white/10 bg-surface/95 px-2.5 py-1.5 text-sm text-ink-dim shadow-toolbar backdrop-blur-md hover:text-ink"
            onClick={() => {
              setDraft(title)
              setEditing(true)
            }}
            title="Rename diagram"
          >
            {title}
          </button>
        )}
        {rightSlot}
        <button
          type="button"
          className="rounded-lg bg-brand px-3.5 py-1.5 text-sm font-medium text-white shadow-toolbar hover:bg-brand-hover"
        >
          Share
        </button>
      </div>
    </header>
  )
}
