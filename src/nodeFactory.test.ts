import { describe, it, expect, beforeEach } from 'vitest'
import { createNode } from './nodeFactory'
import { useDiagramStore } from './store/diagramStore'

describe('createNode factory', () => {
  it('creates a rectangle shape node by default', () => {
    const n = createNode('shape', { x: 100, y: 100 })
    expect(n).not.toBeNull()
    expect(n!.type).toBe('shape')
    expect((n!.data as { shape: string }).shape).toBe('rectangle')
  })

  it('respects the requested shape kind', () => {
    const n = createNode('shape', { x: 0, y: 0 }, { shapeKind: 'diamond' })
    expect((n!.data as { shape: string }).shape).toBe('diamond')
  })

  it('creates text and sticky nodes', () => {
    expect(createNode('text', { x: 0, y: 0 })!.type).toBe('text')
    expect(createNode('sticky', { x: 0, y: 0 })!.type).toBe('sticky')
  })

  it('returns null for non-creating tools', () => {
    expect(createNode('select', { x: 0, y: 0 })).toBeNull()
    expect(createNode('pan', { x: 0, y: 0 })).toBeNull()
    expect(createNode('connector', { x: 0, y: 0 })).toBeNull()
  })

  it('creates use case elements with correct types and defaults', () => {
    const actor = createNode('actor', { x: 0, y: 0 })!
    expect(actor.type).toBe('actor')
    expect((actor.data as { label: string }).label).toBe('Actor')

    const uc = createNode('usecase', { x: 0, y: 0 })!
    expect(uc.type).toBe('usecase')
    expect((uc.data as { label: string }).label).toBe('Use Case')

    const boundary = createNode('boundary', { x: 0, y: 0 })!
    expect(boundary.type).toBe('boundary')
    expect(boundary.zIndex).toBe(-1)
  })

  it('creates a class node with attribute and method compartments', () => {
    const cls = createNode('classNode', { x: 0, y: 0 })!
    expect(cls.type).toBe('classNode')
    const data = cls.data as {
      name: string
      attributes: unknown[]
      methods: unknown[]
    }
    expect(data.name).toBe('ClassName')
    expect(data.attributes.length).toBeGreaterThan(0)
    expect(data.methods.length).toBeGreaterThan(0)
  })

  it('centers shape nodes on the click position', () => {
    const n = createNode('shape', { x: 200, y: 200 })
    // 160x90 default shape, centered
    expect(n!.position).toEqual({ x: 120, y: 155 })
  })

  it('places drag-created shapes at top-left with explicit size', () => {
    const n = createNode(
      'shape',
      { x: 50, y: 80 },
      { width: 220, height: 120, originTopLeft: true },
    )!
    expect(n.position).toEqual({ x: 50, y: 80 })
    expect(n.width).toBe(220)
    expect(n.height).toBe(120)
  })

  it('defaults text alignment to center / middle for new nodes', () => {
    for (const tool of ['shape', 'sticky', 'text', 'usecase', 'actor', 'classNode'] as const) {
      const n = createNode(tool, { x: 0, y: 0 })!
      const d = n.data as {
        textAlign?: string
        verticalAlign?: string
        fontSize?: number
      }
      expect(d.textAlign).toBe('center')
      expect(d.verticalAlign).toBe('middle')
      expect(d.fontSize).toBe(16)
    }
  })
})

describe('isDragCreate', () => {
  it('treats tiny pointer jitter as a click', async () => {
    const { isDragCreate } = await import('./nodeFactory')
    expect(isDragCreate({ x: 10, y: 10 }, { x: 14, y: 12 })).toBe(false)
  })

  it('treats a 6px screen move as a drag', async () => {
    const { isDragCreate } = await import('./nodeFactory')
    expect(isDragCreate({ x: 10, y: 10 }, { x: 16, y: 10 })).toBe(true)
  })
})

describe('normalizeRect', () => {
  it('normalizes drag in any direction', async () => {
    const { normalizeRect } = await import('./nodeFactory')
    expect(normalizeRect({ x: 10, y: 20 }, { x: 40, y: 50 })).toEqual({
      x: 10,
      y: 20,
      width: 30,
      height: 30,
    })
    expect(normalizeRect({ x: 40, y: 50 }, { x: 10, y: 20 })).toEqual({
      x: 10,
      y: 20,
      width: 30,
      height: 30,
    })
  })
})

describe('diagram store node ops', () => {
  beforeEach(() => useDiagramStore.getState().clear())

  it('adds nodes and updates their data', () => {
    const n = createNode('sticky', { x: 0, y: 0 })!
    useDiagramStore.getState().addNode(n)
    expect(useDiagramStore.getState().nodes).toHaveLength(1)

    useDiagramStore.getState().updateNodeData(n.id, { text: 'Hello' })
    expect(
      (useDiagramStore.getState().nodes[0].data as { text: string }).text,
    ).toBe('Hello')
  })

  it('selects a newly added node and deselects the previous one', () => {
    const a = createNode('shape', { x: 0, y: 0 })!
    const b = createNode('shape', { x: 40, y: 40 })!
    const store = useDiagramStore.getState()
    store.addNode(a)
    expect(useDiagramStore.getState().nodes[0].selected).toBe(true)
    expect(useDiagramStore.getState().selectedId).toBe(a.id)

    store.addNode(b)
    const nodes = useDiagramStore.getState().nodes
    expect(nodes[0].selected).toBe(false)
    expect(nodes[1].selected).toBe(true)
    expect(useDiagramStore.getState().selectedId).toBe(b.id)
  })

  it('gives click-placed shapes a compact default size', () => {
    const n = createNode('shape', { x: 0, y: 0 })!
    expect(n.width).toBe(160)
    expect(n.height).toBe(90)
  })

  it('removes a node and its connected edges', () => {
    const a = createNode('shape', { x: 0, y: 0 })!
    const b = createNode('shape', { x: 50, y: 50 })!
    const store = useDiagramStore.getState()
    store.addNode(a)
    store.addNode(b)
    store.onConnect({ source: a.id, target: b.id, sourceHandle: null, targetHandle: null })
    expect(useDiagramStore.getState().edges).toHaveLength(1)

    useDiagramStore.getState().removeNode(a.id)
    expect(useDiagramStore.getState().nodes).toHaveLength(1)
    expect(useDiagramStore.getState().edges).toHaveLength(0)
  })
})
