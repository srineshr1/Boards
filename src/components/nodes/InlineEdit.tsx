import { useEffect, useRef, useState } from 'react'

interface InlineEditProps {
  value: string
  onChange: (next: string) => void
  className?: string
  placeholder?: string
  multiline?: boolean
  /** When true, a single click enters edit mode (used for pure text nodes). */
  editOnClick?: boolean
}

/**
 * Inline-editable label. Double-click (or single click when editOnClick) to
 * edit; commits on blur or Enter (Shift+Enter inserts a newline in multiline).
 */
export function InlineEdit({
  value,
  onChange,
  className = '',
  placeholder = 'Type…',
  multiline = false,
  editOnClick = false,
}: InlineEditProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const ref = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus()
      ref.current.select()
    }
  }, [editing])

  useEffect(() => {
    if (!editing) setDraft(value)
  }, [value, editing])

  const commit = () => {
    setEditing(false)
    onChange(draft)
  }

  if (editing) {
    return (
      <textarea
        ref={ref}
        rows={multiline ? 3 : 1}
        aria-label="Edit text"
        className={`nodrag w-full resize-none bg-transparent text-center outline-none ${className}`}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !(multiline && e.shiftKey)) {
            e.preventDefault()
            commit()
          }
          if (e.key === 'Escape') {
            setDraft(value)
            setEditing(false)
          }
        }}
      />
    )
  }

  return (
    <div
      className={`w-full cursor-text whitespace-pre-wrap break-words ${className}`}
      onClick={editOnClick ? () => setEditing(true) : undefined}
      onDoubleClick={() => setEditing(true)}
    >
      {value || <span className="text-ink-faint">{placeholder}</span>}
    </div>
  )
}
