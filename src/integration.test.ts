import { describe, it, expect, beforeEach } from 'vitest'
import { useDiagramStore } from './store/diagramStore'
import { useDiagramManager } from './store/diagramManager'
import { createNode } from './nodeFactory'
import { db } from './db/database'
import { importJSON, type DiagramFile } from './export/exportDiagram'

async function reset() {
  await db.diagrams.clear()
  useDiagramStore.getState().clear()
  useDiagramManager.setState({ currentId: null, name: 'Untitled', list: [], ready: false })
  localStorage.clear()
}

describe('history (undo/redo)', () => {
  beforeEach(reset)

  it('undoes and redoes node creation', () => {
    const store = useDiagramStore.getState()
    store.addNode(createNode('shape', { x: 0, y: 0 })!)
    store.addNode(createNode('shape', { x: 50, y: 50 })!)
    expect(useDiagramStore.getState().nodes).toHaveLength(2)

    useDiagramStore.getState().undo()
    expect(useDiagramStore.getState().nodes).toHaveLength(1)

    useDiagramStore.getState().undo()
    expect(useDiagramStore.getState().nodes).toHaveLength(0)

    useDiagramStore.getState().redo()
    expect(useDiagramStore.getState().nodes).toHaveLength(1)
  })

  it('duplicates a node offset from the original', () => {
    const n = createNode('classNode', { x: 100, y: 100 })!
    useDiagramStore.getState().addNode(n)
    useDiagramStore.getState().duplicateNode(n.id)
    const all = useDiagramStore.getState().nodes
    expect(all).toHaveLength(2)
    expect(all[1].id).not.toBe(n.id)
    expect(all[1].position).toEqual({ x: n.position.x + 24, y: n.position.y + 24 })
  })

  it('removeSelected deletes flagged nodes and their edges', () => {
    const a = createNode('shape', { x: 0, y: 0 })!
    const b = createNode('shape', { x: 80, y: 0 })!
    a.selected = true
    useDiagramStore.getState().addNode(a)
    useDiagramStore.getState().addNode(b)
    useDiagramStore.getState().connect(
      { source: a.id, target: b.id, sourceHandle: null, targetHandle: null },
      'association',
    )
    useDiagramStore.getState().removeSelected()
    expect(useDiagramStore.getState().nodes).toHaveLength(1)
    expect(useDiagramStore.getState().edges).toHaveLength(0)
  })
})

describe('full flow: create → connect → save → export', () => {
  beforeEach(reset)

  it('persists and the JSON round-trips back to equivalent content', async () => {
    await useDiagramManager.getState().newDiagram('Flow Test')
    const a = createNode('classNode', { x: 0, y: 0 })!
    const b = createNode('classNode', { x: 200, y: 0 })!
    useDiagramStore.getState().addNode(a)
    useDiagramStore.getState().addNode(b)
    useDiagramStore.getState().connect(
      { source: a.id, target: b.id, sourceHandle: 'r', targetHandle: 'l' },
      'composition',
    )
    await useDiagramManager.getState().save()

    const rec = await db.diagrams.get(useDiagramManager.getState().currentId!)
    expect(rec?.nodes).toHaveLength(2)
    expect(rec?.edges).toHaveLength(1)

    // simulate export -> file -> import
    const file: DiagramFile = {
      app: 'boards',
      version: 1,
      name: rec!.name,
      nodes: rec!.nodes,
      edges: rec!.edges,
    }
    const blob = new File([JSON.stringify(file)], 'f.json', {
      type: 'application/json',
    })
    const parsed = await importJSON(blob)
    expect(parsed.nodes).toHaveLength(2)
    expect(parsed.edges[0].data?.relationship).toBe('composition')
  })
})
