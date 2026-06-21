import { useEffect, useState } from 'react'
import { useDiagramManager } from '../store/diagramManager'
import { PlusIcon, TrashIcon } from './icons'

interface DiagramManagerPanelProps {
  open: boolean
  onClose: () => void
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts
  const m = Math.round(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h ago`
  return new Date(ts).toLocaleDateString()
}

export function DiagramManagerPanel({ open, onClose }: DiagramManagerPanelProps) {
  const list = useDiagramManager((s) => s.list)
  const currentId = useDiagramManager((s) => s.currentId)
  const openDiagram = useDiagramManager((s) => s.open)
  const newDiagram = useDiagramManager((s) => s.newDiagram)
  const remove = useDiagramManager((s) => s.remove)
  const refreshList = useDiagramManager((s) => s.refreshList)
  const save = useDiagramManager((s) => s.save)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  useEffect(() => {
    if (open) refreshList()
  }, [open, refreshList])

  if (!open) return null

  return (
    <>
      <div
        className="absolute inset-0 z-30 bg-black/40"
        onClick={onClose}
        aria-hidden
      />
      <aside
        data-testid="diagram-panel"
        className="absolute left-0 top-0 z-40 flex h-full w-72 flex-col border-r border-surface-border bg-surface shadow-toolbar"
      >
        <div className="flex items-center justify-between border-b border-surface-border px-4 py-3">
          <h2 className="text-sm font-semibold text-ink">My Diagrams</h2>
          <button
            aria-label="Close panel"
            onClick={onClose}
            className="rounded p-1 text-ink-dim hover:bg-surface-raised hover:text-ink"
          >
            ✕
          </button>
        </div>

        <button
          onClick={async () => {
            await save()
            await newDiagram()
            onClose()
          }}
          className="mx-3 mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-accent-violet/20 px-3 py-2 text-sm font-medium text-accent-violet ring-1 ring-accent-violet/40 hover:bg-accent-violet/30"
        >
          <PlusIcon width={16} height={16} /> New diagram
        </button>

        <div className="mt-2 flex-1 overflow-y-auto px-2 py-2">
          {list.length === 0 && (
            <p className="px-2 py-4 text-center text-xs text-ink-faint">
              No diagrams yet.
            </p>
          )}
          {list.map((d) => (
            <div
              key={d.id}
              className={[
                'group mb-1 flex items-center justify-between rounded-lg px-2 py-2',
                d.id === currentId
                  ? 'bg-surface-raised ring-1 ring-accent-violet/40'
                  : 'hover:bg-surface-raised',
              ].join(' ')}
            >
              <button
                className="flex-1 text-left"
                onClick={async () => {
                  await save()
                  await openDiagram(d.id)
                  onClose()
                }}
              >
                <div className="truncate text-sm text-ink">{d.name}</div>
                <div className="text-[10px] text-ink-faint">{timeAgo(d.updatedAt)}</div>
              </button>
              {confirmId === d.id ? (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      remove(d.id)
                      setConfirmId(null)
                    }}
                    className="rounded px-1.5 py-0.5 text-[10px] font-medium text-accent-pink ring-1 ring-accent-pink/40"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => setConfirmId(null)}
                    className="rounded px-1.5 py-0.5 text-[10px] text-ink-dim"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  aria-label={`Delete ${d.name}`}
                  onClick={() => setConfirmId(d.id)}
                  className="rounded p-1 text-ink-faint opacity-0 transition-opacity hover:text-accent-pink group-hover:opacity-100"
                >
                  <TrashIcon width={15} height={15} />
                </button>
              )}
            </div>
          ))}
        </div>
      </aside>
    </>
  )
}
