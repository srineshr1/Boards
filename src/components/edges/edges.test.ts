import { describe, it, expect, beforeEach } from 'vitest'
import { useDiagramStore } from '../../store/diagramStore'
import { createNode } from '../../nodeFactory'
import {
  RELATIONSHIP_STYLES,
  RELATIONSHIP_LABELS,
} from './relationshipStyles'
import { getFloatingEndpoints } from './floating'
import { Position, type InternalNode, type Node } from '@xyflow/react'
import type { RelationshipKind } from '../../types'

const ALL: RelationshipKind[] = [
  'association',
  'dependency',
  'include',
  'extend',
  'generalization',
  'aggregation',
  'composition',
]

function mkNode(x: number, y: number, w: number, h: number): InternalNode<Node> {
  return {
    measured: { width: w, height: h },
    internals: { positionAbsolute: { x, y } },
  } as unknown as InternalNode<Node>
}

describe('getFloatingEndpoints', () => {
  it('returns null until both nodes are measured', () => {
    expect(getFloatingEndpoints(undefined, mkNode(0, 0, 100, 60))).toBeNull()
    const unmeasured = { measured: {}, internals: { positionAbsolute: { x: 0, y: 0 } } } as unknown as InternalNode<Node>
    expect(getFloatingEndpoints(unmeasured, mkNode(0, 0, 100, 60))).toBeNull()
  })

  it('attaches to the facing sides for horizontal separation', () => {
    // source box [0..100], target box [400..500]; both centered at y=30.
    const fp = getFloatingEndpoints(mkNode(0, 0, 100, 60), mkNode(400, 0, 100, 60))!
    expect(fp).not.toBeNull()
    expect(fp.sx).toBeGreaterThanOrEqual(90) // source right edge
    expect(fp.tx).toBeLessThanOrEqual(410) // target left edge
    expect(fp.sx).toBeLessThan(fp.tx)
    expect(Math.round(fp.sy)).toBe(30)
    expect(Math.round(fp.ty)).toBe(30)
    expect(fp.sourcePos).toBe(Position.Right)
    expect(fp.targetPos).toBe(Position.Left)
  })

  it('attaches to top/bottom for vertical separation', () => {
    const fp = getFloatingEndpoints(mkNode(0, 0, 100, 60), mkNode(0, 400, 100, 60))!
    expect(fp.sy).toBeGreaterThanOrEqual(50) // source bottom edge
    expect(fp.ty).toBeLessThanOrEqual(410) // target top edge
    expect(fp.sy).toBeLessThan(fp.ty)
    expect(fp.sourcePos).toBe(Position.Bottom)
    expect(fp.targetPos).toBe(Position.Top)
  })

  it('hugs the ellipse outline (not the bounding box) for circle nodes', () => {
    // Diagonal separation: a rectangle endpoint would sit on a corner, but an
    // ellipse endpoint must lie on the outline: ((x-cx)/a)^2 + ((y-cy)/b)^2 = 1.
    const a = mkNode(0, 0, 100, 100) // center (50,50), r=50
    const b = mkNode(200, 200, 100, 100) // center (250,250)
    const rectFp = getFloatingEndpoints(a, b, { sourceShape: 'rect' })!
    const ellFp = getFloatingEndpoints(a, b, { sourceShape: 'ellipse' })!

    // Rect endpoint lands on the corner (50,50)+(50,50) => (100,100).
    expect(Math.round(rectFp.sx)).toBe(100)
    expect(Math.round(rectFp.sy)).toBe(100)

    // Ellipse endpoint lies on the circle of radius 50 around (50,50).
    const dx = ellFp.sx - 50
    const dy = ellFp.sy - 50
    expect(Math.round(Math.hypot(dx, dy))).toBe(50)
    // ...and is pulled inside the bounding-box corner.
    expect(ellFp.sx).toBeLessThan(100)
    expect(ellFp.sy).toBeLessThan(100)
  })

  it('aims endpoints at the via waypoint when provided', () => {
    // Two boxes side by side; a waypoint far below should pull both endpoints
    // toward the bottom of their nodes rather than the facing sides.
    const src = mkNode(0, 0, 100, 60) // center (50,30)
    const tgt = mkNode(200, 0, 100, 60) // center (250,30)
    const fp = getFloatingEndpoints(src, tgt, { via: { x: 150, y: 400 } })!
    expect(fp.sy).toBeGreaterThan(30) // pulled downward
    expect(fp.ty).toBeGreaterThan(30)
    expect(fp.sourcePos).toBe(Position.Bottom)
    expect(fp.targetPos).toBe(Position.Bottom)
  })
})

describe('relationship styles', () => {
  it('defines a style and label for every relationship kind', () => {
    for (const kind of ALL) {
      expect(RELATIONSHIP_STYLES[kind]).toBeDefined()
      expect(RELATIONSHIP_STYLES[kind].defaultColor).toMatch(/^#/)
      expect(RELATIONSHIP_LABELS[kind]).toBeTruthy()
    }
  })

  it('uses correct UML decorations', () => {
    expect(RELATIONSHIP_STYLES.generalization.markerEnd).toBe('triangle')
    expect(RELATIONSHIP_STYLES.aggregation.markerStart).toBe('diamond-hollow')
    expect(RELATIONSHIP_STYLES.composition.markerStart).toBe('diamond-filled')
    expect(RELATIONSHIP_STYLES.dependency.dashed).toBe(true)
    expect(RELATIONSHIP_STYLES.include.stereotype).toBe('«include»')
  })
})

describe('connect action', () => {
  beforeEach(() => useDiagramStore.getState().clear())

  it('creates a relationship edge with the chosen kind and default color', () => {
    const a = createNode('shape', { x: 0, y: 0 })!
    const b = createNode('shape', { x: 100, y: 100 })!
    const store = useDiagramStore.getState()
    store.addNode(a)
    store.addNode(b)
    store.connect(
      { source: a.id, target: b.id, sourceHandle: 'r', targetHandle: 'l' },
      'composition',
    )

    const edge = useDiagramStore.getState().edges[0]
    expect(edge.type).toBe('relationship')
    expect(edge.data?.relationship).toBe('composition')
    expect(edge.data?.color).toBe(RELATIONSHIP_STYLES.composition.defaultColor)
  })

  it('lets edge data be updated (e.g. label)', () => {
    const a = createNode('shape', { x: 0, y: 0 })!
    const b = createNode('shape', { x: 100, y: 100 })!
    const store = useDiagramStore.getState()
    store.addNode(a)
    store.addNode(b)
    store.connect({ source: a.id, target: b.id, sourceHandle: null, targetHandle: null }, 'association')
    const id = useDiagramStore.getState().edges[0].id
    useDiagramStore.getState().updateEdgeData(id, { label: '1..*' })
    expect(useDiagramStore.getState().edges[0].data?.label).toBe('1..*')
  })

  it('sets and clears the midpoint bend without pushing undo history', () => {
    const a = createNode('shape', { x: 0, y: 0 })!
    const b = createNode('shape', { x: 100, y: 100 })!
    const store = useDiagramStore.getState()
    store.addNode(a)
    store.addNode(b)
    store.connect({ source: a.id, target: b.id, sourceHandle: null, targetHandle: null }, 'association')
    const id = useDiagramStore.getState().edges[0].id

    const historyBefore = useDiagramStore.getState().past.length
    useDiagramStore.getState().setEdgeMidpoint(id, { x: 20, y: -30 })
    expect(useDiagramStore.getState().edges[0].data?.midpointOffset).toEqual({ x: 20, y: -30 })
    // Live drag updates must not grow the undo stack (commit happens once, elsewhere).
    expect(useDiagramStore.getState().past.length).toBe(historyBefore)

    useDiagramStore.getState().setEdgeMidpoint(id, null)
    expect(useDiagramStore.getState().edges[0].data?.midpointOffset).toBeUndefined()
  })
})
