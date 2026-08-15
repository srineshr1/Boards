import type { XYPosition } from '@xyflow/react'
import type { AppNode } from './types'
import { nextId } from './store/diagramStore'
import type { ToolId } from './store/toolStore'
import type { ShapeKind } from './types'
import { DEFAULT_TEXT_STYLE } from './lib/textStyle'

export interface CreateOpts {
  shapeKind?: ShapeKind
  /** Explicit size (used by click-drag create). */
  width?: number
  height?: number
  /**
   * When true, `position` is the top-left of the node.
   * Default: center the node on `position` (legacy click-to-place).
   */
  originTopLeft?: boolean
}

/** Default stroke matches Excalidraw dark mode (light ink on #121212). */
const DEFAULT_STROKE = '#e8e8e8'

const SHAPE_COLORS: Record<ShapeKind, string> = {
  rectangle: DEFAULT_STROKE,
  ellipse: DEFAULT_STROKE,
  diamond: DEFAULT_STROKE,
}

/** Default dimensions when the user only clicks (no drag). */
export const DEFAULT_SIZES: Partial<Record<ToolId, { w: number; h: number }>> = {
  shape: { w: 160, h: 90 },
  sticky: { w: 170, h: 170 },
  actor: { w: 70, h: 110 },
  usecase: { w: 160, h: 90 },
  boundary: { w: 360, h: 280 },
  classNode: { w: 200, h: 150 },
  frame: { w: 320, h: 240 },
}

/** Tools that support click-and-drag sizing. */
export const DRAG_CREATE_TOOLS: ReadonlySet<ToolId> = new Set([
  'shape',
  'sticky',
  'usecase',
  'boundary',
  'classNode',
  'frame',
])

/**
 * Build a default node for the given tool at a flow position. Returns null for
 * tools that do not create nodes (select, pan, connector).
 */
export function createNode(
  tool: ToolId,
  position: XYPosition,
  opts: CreateOpts = {},
): AppNode | null {
  const id = nextId()
  const defaults = DEFAULT_SIZES[tool]
  const w = opts.width ?? defaults?.w ?? 160
  const h = opts.height ?? defaults?.h ?? 90
  const text = { ...DEFAULT_TEXT_STYLE }

  const place = (pw: number, ph: number): XYPosition =>
    opts.originTopLeft
      ? { x: position.x, y: position.y }
      : { x: position.x - pw / 2, y: position.y - ph / 2 }

  switch (tool) {
    case 'shape': {
      const shape = opts.shapeKind ?? 'rectangle'
      return {
        id,
        type: 'shape',
        position: place(w, h),
        data: { label: '', shape, color: SHAPE_COLORS[shape], ...text },
        width: w,
        height: h,
      }
    }
    case 'text':
      return {
        id,
        type: 'text',
        position,
        data: { text: '', ...text },
      }
    case 'sticky':
      return {
        id,
        type: 'sticky',
        position: place(w, h),
        data: { text: '', color: '#ffec99', ...text },
        width: w,
        height: h,
      }
    case 'actor':
      return {
        id,
        type: 'actor',
        position: place(w, h),
        data: { label: 'Actor', ...text },
        width: w,
        height: h,
      }
    case 'usecase':
      return {
        id,
        type: 'usecase',
        position: place(w, h),
        data: { label: 'Use Case', color: DEFAULT_STROKE, ...text },
        width: w,
        height: h,
      }
    case 'boundary':
      return {
        id,
        type: 'boundary',
        position: place(w, h),
        data: { label: 'System', ...text },
        width: w,
        height: h,
        zIndex: -1,
      }
    case 'classNode':
      return {
        id,
        type: 'classNode',
        position: place(w, h),
        data: {
          name: 'ClassName',
          attributes: [{ id: nextId('m'), visibility: '+', text: 'field: Type' }],
          methods: [{ id: nextId('m'), visibility: '+', text: 'method(): void' }],
          color: DEFAULT_STROKE,
          ...text,
        },
        width: w,
        height: h,
      }
    case 'frame':
      return {
        id,
        type: 'boundary',
        position: place(w, h),
        data: { label: 'Frame', ...text },
        width: w,
        height: h,
        zIndex: -1,
      }
    default:
      return null
  }
}

/** Screen-space threshold that separates a click-to-place from a size-drag. */
export const MIN_DRAG_PX = 6

/** Whether a pointer gesture is a size-drag (screen space) vs a click. */
export function isDragCreate(
  startScreen: XYPosition,
  currentScreen: XYPosition,
  threshold = MIN_DRAG_PX,
): boolean {
  return (
    Math.abs(currentScreen.x - startScreen.x) >= threshold ||
    Math.abs(currentScreen.y - startScreen.y) >= threshold
  )
}

/** Normalize a drag rectangle (supports dragging in any direction). */
export function normalizeRect(
  a: XYPosition,
  b: XYPosition,
): { x: number; y: number; width: number; height: number } {
  const x = Math.min(a.x, b.x)
  const y = Math.min(a.y, b.y)
  return {
    x,
    y,
    width: Math.abs(b.x - a.x),
    height: Math.abs(b.y - a.y),
  }
}
