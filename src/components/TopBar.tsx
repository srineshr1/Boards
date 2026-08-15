import { useState } from 'react'
import { CheckIcon, FilesIcon, ShareIcon } from './icons'
import { Button, IconButton } from './ui'

interface TopBarProps {
  title: string
  onTitleChange?: (title: string) => void
  onOpenDiagrams?: () => void
  rightSlot?: React.ReactNode
}

/**
 * Copies the current diagram link to the clipboard and shows a transient
 * "Copied" confirmation. No backend sharing exists yet, so this shares the URL.
 */
function ShareButton() {
  const [copied, setCopied] = useState(false)

  const onShare = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard unavailable (e.g. insecure context) — silently ignore.
    }
  }

  return (
    <Button
      variant="primary"
      className="border border-white/10 bg-gradient-to-b from-[#7c78ea] to-[#5b57d1] px-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_6px_20px_-6px_rgba(105,101,219,0.7)] sm:px-3"
      onClick={onShare}
      aria-label={copied ? 'Copied' : 'Share'}
      leadingIcon={
        copied ? <CheckIcon width={15} height={15} /> : <ShareIcon width={15} height={15} />
      }
      aria-live="polite"
    >
      <span className="hidden sm:inline">{copied ? 'Copied' : 'Share'}</span>
    </Button>
  )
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
    <header data-testid="top-bar" className="pointer-events-none absolute inset-x-0 top-0 z-chrome">
      {/* Top-left menu */}
      {onOpenDiagrams && (
        <div className="pointer-events-auto absolute left-3 top-3">
          <IconButton
            label="My diagrams"
            variant="secondary"
            className="shadow-chrome"
            tooltipSide="right"
            onClick={onOpenDiagrams}
          >
            <FilesIcon width={18} height={18} />
          </IconButton>
        </div>
      )}

      {/* Top-right actions */}
      <div className="pointer-events-auto absolute right-3 top-3 flex items-center gap-2">
        {editing ? (
          <input
            autoFocus
            aria-label="Diagram title"
            className="focus-ring h-8 rounded-lg border border-white/10 bg-surface/95 px-2.5 text-[13px] text-ink shadow-chrome outline-none ring-1 ring-brand/50 backdrop-blur-md"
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
          <Button
            variant="secondary"
            className="hidden max-w-[12rem] shadow-chrome sm:inline-flex"
            title="Rename diagram"
            onClick={() => {
              setDraft(title)
              setEditing(true)
            }}
          >
            <span className="truncate">{title}</span>
          </Button>
        )}
        {rightSlot}
        <ShareButton />
      </div>
    </header>
  )
}
