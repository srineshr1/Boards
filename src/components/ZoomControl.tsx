import { useReactFlow, useStore } from '@xyflow/react'
import { useDiagramStore } from '../store/diagramStore'
import { MinusIcon, PlusIcon, RedoIcon, UndoIcon } from './icons'

/**
 * Bottom-left zoom + history — matches Excalidraw's docked controls.
 */
export function ZoomControl() {
  const { zoomIn, zoomOut, zoomTo } = useReactFlow()
  const zoom = useStore((s) => s.transform[2])
  const pct = Math.round(zoom * 100)

  const undo = useDiagramStore((s) => s.undo)
  const redo = useDiagramStore((s) => s.redo)
  const canUndo = useDiagramStore((s) => s.past.length > 0)
  const canRedo = useDiagramStore((s) => s.future.length > 0)

  const btn =
    'flex h-8 w-8 items-center justify-center rounded-md text-ink-dim hover:bg-white/5 hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent'

  return (
    <div
      data-testid="zoom-control"
      className="pointer-events-auto absolute bottom-4 left-4 z-20 flex items-center gap-0.5 rounded-lg border border-white/10 bg-surface/95 p-1 shadow-toolbar backdrop-blur-md"
    >
      <button
        aria-label="Zoom out"
        title="Zoom out"
        onClick={() => zoomOut({ duration: 150 })}
        className={btn}
      >
        <MinusIcon width={15} height={15} />
      </button>
      <button
        aria-label="Reset zoom"
        title="Reset to 100%"
        onClick={() => zoomTo(1, { duration: 150 })}
        className="min-w-[3.25rem] rounded-md px-1.5 py-1 text-center text-xs tabular-nums text-ink-dim hover:bg-white/5 hover:text-ink"
      >
        {pct}%
      </button>
      <button
        aria-label="Zoom in"
        title="Zoom in"
        onClick={() => zoomIn({ duration: 150 })}
        className={btn}
      >
        <PlusIcon width={15} height={15} />
      </button>
      <div className="mx-0.5 h-5 w-px bg-white/10" />
      <button
        type="button"
        aria-label="Undo"
        title="Undo (Ctrl+Z)"
        disabled={!canUndo}
        onClick={() => undo()}
        className={btn}
      >
        <UndoIcon width={15} height={15} />
      </button>
      <button
        type="button"
        aria-label="Redo"
        title="Redo (Ctrl+Shift+Z)"
        disabled={!canRedo}
        onClick={() => redo()}
        className={btn}
      >
        <RedoIcon width={15} height={15} />
      </button>
    </div>
  )
}
