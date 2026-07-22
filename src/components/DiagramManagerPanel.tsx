import { useEffect, useState } from 'react'
import { useDiagramManager } from '../store/diagramManager'
import { CloseIcon, PlusIcon, TrashIcon } from './icons'
import { DrawerHeader, IconButton } from './ui'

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
        className="absolute inset-0 z-overlay bg-black/40 animate-fade-in"
        onClick={onClose}
        aria-hidden
      />
      <aside
        data-testid="diagram-panel"
        className="absolute left-3 top-16 bottom-3 z-drawer flex w-72 max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-xl border border-white/10 bg-surface shadow-overlay animate-slide-in-left"
      >
        <DrawerHeader
          title="My Diagrams"
          actions={
            <IconButton label="Close panel" size="sm" tooltipSide="bottom" onClick={onClose}>
              <CloseIcon width={16} height={16} />
            </IconButton>
          }
        />

        <button
          type="button"
          onClick={async () => {
            await save()
            await newDiagram()
            onClose()
          }}
          className="focus-ring mx-3 mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-accent-violet/20 px-3 py-2 text-sm font-medium text-accent-violet ring-1 ring-accent-violet/40 transition-colors hover:bg-accent-violet/30"
        >
          <PlusIcon width={16} height={16} /> New diagram
        </button>

        <div className="mt-2 flex-1 overflow-y-auto px-2 py-2">
          {list.length === 0 && (
            <p className="px-2 py-4 text-center text-xs text-ink-faint">No diagrams yet.</p>
          )}
          {list.map((d) => (
            <div
              key={d.id}
              className={[
                'group mb-1 flex items-center justify-between rounded-lg px-2 py-2 transition-colors',
                d.id === currentId
                  ? 'bg-surface-raised ring-1 ring-accent-violet/40'
                  : 'hover:bg-surface-raised',
              ].join(' ')}
            >
              <button
                className="focus-ring min-w-0 flex-1 rounded text-left"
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
                    className="focus-ring rounded-md px-1.5 py-0.5 text-[10px] font-medium text-accent-pink ring-1 ring-accent-pink/40 transition-colors hover:bg-accent-pink/10"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => setConfirmId(null)}
                    className="focus-ring rounded-md px-1.5 py-0.5 text-[10px] text-ink-dim transition-colors hover:text-ink"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  aria-label={`Delete ${d.name}`}
                  onClick={() => setConfirmId(d.id)}
                  className="focus-ring rounded-md p-1 text-ink-faint opacity-0 transition-opacity hover:text-accent-pink group-hover:opacity-100 focus-visible:opacity-100"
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
