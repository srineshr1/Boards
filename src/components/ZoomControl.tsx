import { useReactFlow, useStore } from '@xyflow/react'
import { useDiagramStore } from '../store/diagramStore'
import { MinusIcon, PlusIcon, RedoIcon, UndoIcon } from './icons'
import { Divider, IconButton, Panel, Tooltip } from './ui'

/**
 * Bottom-left zoom + history — matches Excalidraw's docked controls.
 */
export function ZoomControl() {
  const { zoomIn, zoomOut, zoomTo, fitView } = useReactFlow()
  const zoom = useStore((s) => s.transform[2])
  const pct = Math.round(zoom * 100)

  const undo = useDiagramStore((s) => s.undo)
  const redo = useDiagramStore((s) => s.redo)
  const canUndo = useDiagramStore((s) => s.past.length > 0)
  const canRedo = useDiagramStore((s) => s.future.length > 0)

  return (
    <Panel
      data-testid="zoom-control"
      className="pointer-events-auto absolute bottom-3 left-3 z-chrome flex h-8 items-center gap-0.5 px-1"
    >
      <IconButton
        label="Zoom out"
        size="sm"
        shortcut="−"
        onClick={() => zoomOut({ duration: 150 })}
      >
        <MinusIcon width={15} height={15} />
      </IconButton>

      <Tooltip label="Click: 100% · double-click: fit">
        <button
          type="button"
          aria-label="Reset zoom"
          onClick={() => zoomTo(1, { duration: 150 })}
          onDoubleClick={(e) => {
            e.preventDefault()
            void fitView({ padding: 0.2, duration: 180, maxZoom: 1 })
          }}
          className="focus-ring flex h-7 min-w-[3.25rem] items-center justify-center rounded-lg px-1.5 text-center text-[13px] font-medium tabular-nums text-ink-dim transition-colors duration-150 ease-out-soft hover:bg-white/5 hover:text-ink"
        >
          {pct}%
        </button>
      </Tooltip>

      <IconButton
        label="Zoom in"
        size="sm"
        shortcut="+"
        onClick={() => zoomIn({ duration: 150 })}
      >
        <PlusIcon width={15} height={15} />
      </IconButton>

      <Divider />

      <IconButton
        label="Undo"
        size="sm"
        shortcut="Ctrl+Z"
        disabled={!canUndo}
        onClick={() => undo()}
      >
        <UndoIcon width={15} height={15} />
      </IconButton>
      <IconButton
        label="Redo"
        size="sm"
        shortcut="Ctrl+Shift+Z"
        disabled={!canRedo}
        onClick={() => redo()}
      >
        <RedoIcon width={15} height={15} />
      </IconButton>
    </Panel>
  )
}
