import { describe, it, expect, beforeEach } from 'vitest'
import { applyAutoLayout, buildDiagram, buildNode } from './diagramBuilder'
import { useDiagramStore } from '../store/diagramStore'

beforeEach(() => {
  useDiagramStore.getState().clear()
})

describe('buildNode', () => {
  it('builds a class node with attributes and methods', () => {
    const node = buildNode({
      id: 'Order',
      kind: 'classNode',
      x: 10,
      y: 20,
      name: 'Order',
      attributes: [{ visibility: '-', text: 'id: string' }],
      methods: [{ visibility: '+', text: 'total(): number' }],
    })
    expect(node.id).toBe('Order')
    expect(node.type).toBe('classNode')
    expect(node.position).toEqual({ x: 10, y: 20 })
    const data = node.data as {
      name: string
      attributes: Array<{ visibility: string; text: string }>
      methods: Array<{ visibility: string; text: string }>
    }
    expect(data.name).toBe('Order')
    expect(data.attributes[0]).toMatchObject({ visibility: '-', text: 'id: string' })
    expect(data.methods[0]).toMatchObject({ visibility: '+', text: 'total(): number' })
  })

  it('builds actor, usecase, and boundary nodes', () => {
    expect(buildNode({ id: 'a', kind: 'actor', label: 'User' }).type).toBe('actor')
    expect(buildNode({ id: 'u', kind: 'usecase', label: 'Login' }).type).toBe('usecase')
    const b = buildNode({ id: 'b', kind: 'boundary', label: 'ATM' })
    expect(b.type).toBe('boundary')
    expect(b.zIndex).toBe(-1)
  })
})

describe('applyAutoLayout', () => {
  it('fills missing coordinates on a grid', () => {
    const nodes = applyAutoLayout([
      { id: 'a', kind: 'classNode' },
      { id: 'b', kind: 'classNode' },
      { id: 'c', kind: 'classNode', x: 500, y: 500 },
    ])
    expect(nodes[0].x).toBeDefined()
    expect(nodes[1].x).toBeDefined()
    expect(nodes[2].x).toBe(500)
    expect(nodes[2].y).toBe(500)
  })
})

describe('buildDiagram', () => {
  it('builds nodes and edges with relationship data', () => {
    const { nodes, edges } = buildDiagram({
      nodes: [
        { id: 'Customer', kind: 'classNode', x: 0, y: 0, name: 'Customer' },
        { id: 'Order', kind: 'classNode', x: 250, y: 0, name: 'Order' },
      ],
      edges: [
        {
          source: 'Customer',
          target: 'Order',
          relationship: 'association',
          label: 'places',
          sourceMultiplicity: '1',
          targetMultiplicity: '0..*',
        },
      ],
    })
    expect(nodes).toHaveLength(2)
    expect(edges).toHaveLength(1)
    expect(edges[0].type).toBe('relationship')
    expect(edges[0].data?.relationship).toBe('association')
    expect(edges[0].data?.label).toBe('places')
  })

  it('rejects duplicate ids and missing edge endpoints', () => {
    expect(() =>
      buildDiagram({
        nodes: [
          { id: 'A', kind: 'classNode' },
          { id: 'A', kind: 'classNode' },
        ],
      }),
    ).toThrow(/Duplicate/)

    expect(() =>
      buildDiagram({
        nodes: [{ id: 'A', kind: 'classNode' }],
        edges: [{ source: 'A', target: 'B', relationship: 'association' }],
      }),
    ).toThrow(/not found/)
  })
})
