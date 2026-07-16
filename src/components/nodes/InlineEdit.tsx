import { useEffect, useRef, useState } from 'react'
import type { TextAlign } from '../../types'
import { textAlignClass } from '../../lib/textStyle'

interface InlineEditProps {
  value: string
  onChange: (next: string) => void
  className?: string
  placeholder?: string
  multiline?: boolean
  /** When true, a single click enters edit mode (used for pure text nodes). */
  editOnClick?: boolean
  textAlign?: TextAlign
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
  textAlign = 'center',
}: InlineEditProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const ref = useRef<HTMLTextAreaElement>(null)
  const alignCls = textAlignClass(textAlign)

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
        className={`nodrag w-full resize-none bg-transparent outline-none ${alignCls} ${className}`}
        style={{ textAlign }}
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
      className={`w-full cursor-text whitespace-pre-wrap break-words ${alignCls} ${className}`}
      style={{ textAlign }}
      onClick={editOnClick ? () => setEditing(true) : undefined}
      onDoubleClick={() => setEditing(true)}
    >
      {value || <span className="text-ink-faint">{placeholder}</span>}
    </div>
  )
}
