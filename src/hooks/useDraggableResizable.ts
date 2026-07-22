import { useCallback, useEffect, useRef, useState } from 'react'

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export type ResizeHandle = 'e' | 's' | 'se' | 'w' | 'sw'
type InteractionKind = 'move' | ResizeHandle

interface DragSnapshot {
  kind: InteractionKind
  startX: number
  startY: number
  rect: Rect
}

const MARGIN = 12

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export interface UseDraggableResizableOptions {
  rect: Rect
  minWidth: number
  minHeight: number
  maxWidthRatio?: number
  maxHeightRatio?: number
  onChange: (rect: Rect) => void
  onCommit: (rect: Rect) => void
}

/**
 * Drives a viewport-bounded, draggable + resizable rectangle entirely
 * through React state. The active interaction (if any) lives in state so
 * window pointermove/pointerup listeners are attached/detached by a single
 * effect keyed on that state — no imperative addEventListener calls inside
 * event handlers, which keeps behavior deterministic for both real pointer
 * input and dispatched events in tests.
 */
export function useDraggableResizable({
  rect,
  minWidth,
  minHeight,
  maxWidthRatio = 0.9,
  maxHeightRatio = 0.9,
  onChange,
  onCommit,
}: UseDraggableResizableOptions) {
  const [drag, setDrag] = useState<DragSnapshot | null>(null)
  const rectRef = useRef(rect)
  rectRef.current = rect

  const beginInteraction = useCallback(
    (kind: InteractionKind) => (e: React.PointerEvent) => {
      e.preventDefault()
      setDrag({ kind, startX: e.clientX, startY: e.clientY, rect: rectRef.current })
    },
    [],
  )

  useEffect(() => {
    if (!drag) return

    const handleMove = (e: PointerEvent) => {
      const dx = e.clientX - drag.startX
      const dy = e.clientY - drag.startY
      const vw = window.innerWidth
      const vh = window.innerHeight
      const maxW = vw * maxWidthRatio
      const maxH = vh * maxHeightRatio

      let { x, y, width, height } = drag.rect

      if (drag.kind === 'move') {
        x = clamp(drag.rect.x + dx, MARGIN, Math.max(MARGIN, vw - drag.rect.width - MARGIN))
        y = clamp(drag.rect.y + dy, MARGIN, Math.max(MARGIN, vh - drag.rect.height - MARGIN))
      } else {
        if (drag.kind.includes('e')) {
          width = clamp(drag.rect.width + dx, minWidth, Math.min(maxW, vw - drag.rect.x - MARGIN))
        }
        if (drag.kind.includes('s')) {
          height = clamp(
            drag.rect.height + dy,
            minHeight,
            Math.min(maxH, vh - drag.rect.y - MARGIN),
          )
        }
        if (drag.kind.includes('w')) {
          const rawWidth = clamp(drag.rect.width - dx, minWidth, maxW)
          x = clamp(
            drag.rect.x + (drag.rect.width - rawWidth),
            MARGIN,
            drag.rect.x + drag.rect.width - minWidth,
          )
          width = drag.rect.x + drag.rect.width - x
        }
      }

      onChange({ x, y, width, height })
    }

    const handleUp = () => {
      onCommit(rectRef.current)
      setDrag(null)
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
    }
    // onChange/onCommit intentionally excluded: identity may change per
    // render, but the drag snapshot itself is the only thing that should
    // re-attach these listeners.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag, minWidth, minHeight, maxWidthRatio, maxHeightRatio])

  return { beginInteraction, isDragging: drag !== null }
}
