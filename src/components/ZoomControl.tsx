import { useReactFlow, useStore } from '@xyflow/react'

/**
 * Bottom-left zoom control: collapse/fit, minus, percentage, plus —
 * matching the ClickUp whiteboard zoom widget.
 */
export function ZoomControl() {
  const { zoomIn, zoomOut, fitView, zoomTo } = useReactFlow()
  const zoom = useStore((s) => s.transform[2])
  const pct = Math.round(zoom * 100)

  return (
    <div
      data-testid="zoom-control"
      className="pointer-events-auto absolute bottom-4 left-4 z-20 flex items-center gap-1 rounded-xl border border-surface-border bg-surface/90 p-1 shadow-toolbar backdrop-blur"
    >
      <button
        aria-label="Fit view"
        title="Fit to view"
        onClick={() => fitView({ padding: 0.2, duration: 200 })}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-dim hover:bg-surface-raised hover:text-ink"
      >
        ⤢
      </button>
      <button
        aria-label="Zoom out"
        title="Zoom out"
        onClick={() => zoomOut({ duration: 150 })}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-dim hover:bg-surface-raised hover:text-ink"
      >
        −
      </button>
      <button
        aria-label="Reset zoom"
        title="Reset to 100%"
        onClick={() => zoomTo(1, { duration: 150 })}
        className="min-w-[3rem] rounded-lg px-2 py-1 text-center text-xs font-medium tabular-nums text-ink-dim hover:bg-surface-raised hover:text-ink"
      >
        {pct}%
      </button>
      <button
        aria-label="Zoom in"
        title="Zoom in"
        onClick={() => zoomIn({ duration: 150 })}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-dim hover:bg-surface-raised hover:text-ink"
      >
        +
      </button>
    </div>
  )
}
