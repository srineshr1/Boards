import type { XYPosition } from '@xyflow/react'
import type { AppNode } from './types'
import { nextId } from './store/diagramStore'
import type { ToolId } from './store/toolStore'
import type { ShapeKind } from './types'

interface CreateOpts {
  shapeKind?: ShapeKind
}

const SHAPE_COLORS: Record<ShapeKind, string> = {
  rectangle: '#a855f7',
  ellipse: '#3b82f6',
  diamond: '#f97316',
}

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
  const centered = (w: number, h: number): XYPosition => ({
    x: position.x - w / 2,
    y: position.y - h / 2,
  })

  switch (tool) {
    case 'shape': {
      const shape = opts.shapeKind ?? 'rectangle'
      return {
        id,
        type: 'shape',
        position: centered(160, 90),
        data: { label: '', shape, color: SHAPE_COLORS[shape] },
        width: 160,
        height: 90,
      }
    }
    case 'text':
      return {
        id,
        type: 'text',
        position,
        data: { text: '' },
      }
    case 'sticky':
      return {
        id,
        type: 'sticky',
        position: centered(170, 170),
        data: { text: '', color: '#eab308' },
        width: 170,
        height: 170,
      }
    case 'actor':
      return {
        id,
        type: 'actor',
        position: centered(70, 110),
        data: { label: 'Actor' },
        width: 70,
        height: 110,
      }
    case 'usecase':
      return {
        id,
        type: 'usecase',
        position: centered(160, 90),
        data: { label: 'Use Case', color: '#a855f7' },
        width: 160,
        height: 90,
      }
    case 'boundary':
      return {
        id,
        type: 'boundary',
        position: centered(360, 280),
        data: { label: 'System' },
        width: 360,
        height: 280,
        zIndex: -1,
      }
    case 'classNode':
      return {
        id,
        type: 'classNode',
        position: centered(200, 150),
        data: {
          name: 'ClassName',
          attributes: [{ id: nextId('m'), visibility: '+', text: 'field: Type' }],
          methods: [{ id: nextId('m'), visibility: '+', text: 'method(): void' }],
          color: '#22c55e',
        },
        width: 200,
      }
    default:
      return null
  }
}
