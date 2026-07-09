import { describe, it, expect, beforeEach } from 'vitest'
import { executeTool } from './tools'
import { useDiagramStore } from '../store/diagramStore'

beforeEach(() => {
  useDiagramStore.getState().clear()
})

describe('executeTool', () => {
  it('create_diagram replace puts nodes and edges on the store', () => {
    const result = JSON.parse(
      executeTool(
        'create_diagram',
        JSON.stringify({
          mode: 'replace',
          nodes: [
            { id: 'Book', kind: 'classNode', x: 0, y: 0, name: 'Book' },
            { id: 'Author', kind: 'classNode', x: 250, y: 0, name: 'Author' },
          ],
          edges: [
            {
              source: 'Author',
              target: 'Book',
              relationship: 'association',
              label: 'writes',
            },
          ],
        }),
      ),
    )
    expect(result.ok).toBe(true)
    expect(result.nodeCount).toBe(2)
    expect(result.edgeCount).toBe(1)

    const { nodes, edges } = useDiagramStore.getState()
    expect(nodes.map((n) => n.id).sort()).toEqual(['Author', 'Book'])
    expect(edges[0].source).toBe('Author')
    expect(edges[0].target).toBe('Book')
  })

  it('create_diagram supports undo via replaceDiagram', () => {
    executeTool(
      'create_diagram',
      JSON.stringify({
        nodes: [{ id: 'A', kind: 'classNode', x: 0, y: 0, name: 'A' }],
      }),
    )
    expect(useDiagramStore.getState().nodes).toHaveLength(1)

    executeTool(
      'create_diagram',
      JSON.stringify({
        nodes: [
          { id: 'B', kind: 'classNode', x: 0, y: 0, name: 'B' },
          { id: 'C', kind: 'classNode', x: 100, y: 0, name: 'C' },
        ],
      }),
    )
    expect(useDiagramStore.getState().nodes).toHaveLength(2)

    useDiagramStore.getState().undo()
    expect(useDiagramStore.getState().nodes).toHaveLength(1)
    expect(useDiagramStore.getState().nodes[0].id).toBe('A')
  })

  it('get_diagram returns a summary', () => {
    executeTool(
      'create_diagram',
      JSON.stringify({
        nodes: [{ id: 'X', kind: 'actor', label: 'User', x: 0, y: 0 }],
      }),
    )
    const summary = JSON.parse(executeTool('get_diagram', '{}'))
    expect(summary.nodeCount).toBe(1)
    expect(summary.nodes[0].id).toBe('X')
    expect(summary.nodes[0].kind).toBe('actor')
  })

  it('update_nodes patches labels', () => {
    executeTool(
      'create_diagram',
      JSON.stringify({
        nodes: [{ id: 'A', kind: 'classNode', x: 0, y: 0, name: 'Old' }],
      }),
    )
    executeTool(
      'update_nodes',
      JSON.stringify({
        nodes: [{ id: 'A', name: 'New' }],
      }),
    )
    const node = useDiagramStore.getState().nodes[0]
    expect((node.data as { name: string }).name).toBe('New')
  })

  it('connect_nodes adds an edge', () => {
    executeTool(
      'create_diagram',
      JSON.stringify({
        nodes: [
          { id: 'A', kind: 'classNode', x: 0, y: 0, name: 'A' },
          { id: 'B', kind: 'classNode', x: 200, y: 0, name: 'B' },
        ],
      }),
    )
    const res = JSON.parse(
      executeTool(
        'connect_nodes',
        JSON.stringify({
          source: 'A',
          target: 'B',
          relationship: 'composition',
        }),
      ),
    )
    expect(res.ok).toBe(true)
    expect(useDiagramStore.getState().edges).toHaveLength(1)
    expect(useDiagramStore.getState().edges[0].data?.relationship).toBe('composition')
  })

  it('clear_diagram empties the canvas but keeps undo', () => {
    executeTool(
      'create_diagram',
      JSON.stringify({
        nodes: [{ id: 'A', kind: 'classNode', x: 0, y: 0, name: 'A' }],
      }),
    )
    executeTool('clear_diagram', '{}')
    expect(useDiagramStore.getState().nodes).toHaveLength(0)
    useDiagramStore.getState().undo()
    expect(useDiagramStore.getState().nodes).toHaveLength(1)
  })

  it('append mode merges without wiping existing nodes', () => {
    executeTool(
      'create_diagram',
      JSON.stringify({
        nodes: [{ id: 'A', kind: 'classNode', x: 0, y: 0, name: 'A' }],
      }),
    )
    executeTool(
      'create_diagram',
      JSON.stringify({
        mode: 'append',
        nodes: [{ id: 'B', kind: 'classNode', x: 100, y: 0, name: 'B' }],
        edges: [{ source: 'A', target: 'B', relationship: 'association' }],
      }),
    )
    const { nodes, edges } = useDiagramStore.getState()
    expect(nodes.map((n) => n.id).sort()).toEqual(['A', 'B'])
    expect(edges).toHaveLength(1)
  })

  it('throws on unknown tool', () => {
    expect(() => executeTool('nope', '{}')).toThrow(/Unknown tool/)
  })
})
