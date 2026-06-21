import { describe, it, expect, beforeEach } from 'vitest'
import { db, diagramRepo } from '../db/database'
import { useDiagramManager } from './diagramManager'
import { useDiagramStore } from './diagramStore'
import { createNode } from '../nodeFactory'

async function resetAll() {
  await db.diagrams.clear()
  useDiagramStore.getState().clear()
  useDiagramManager.setState({
    currentId: null,
    name: 'Untitled Diagram',
    list: [],
    ready: false,
  })
  localStorage.clear()
}

describe('diagram persistence', () => {
  beforeEach(async () => {
    await resetAll()
  })

  it('saves and restores nodes/edges across a reload', async () => {
    // create a diagram and add content
    const id = await useDiagramManager.getState().newDiagram('My UML')
    const a = createNode('classNode', { x: 0, y: 0 })!
    const b = createNode('classNode', { x: 200, y: 0 })!
    useDiagramStore.getState().addNode(a)
    useDiagramStore.getState().addNode(b)
    useDiagramStore.getState().connect(
      { source: a.id, target: b.id, sourceHandle: 'r', targetHandle: 'l' },
      'generalization',
    )
    await useDiagramManager.getState().save()

    // simulate reload: clear canvas + manager, then re-init
    useDiagramStore.getState().clear()
    useDiagramManager.setState({ ready: false, currentId: null })
    await useDiagramManager.getState().init()

    expect(useDiagramManager.getState().currentId).toBe(id)
    expect(useDiagramStore.getState().nodes).toHaveLength(2)
    expect(useDiagramStore.getState().edges).toHaveLength(1)
    expect(useDiagramStore.getState().edges[0].data?.relationship).toBe(
      'generalization',
    )
  })

  it('lists, renames, and deletes diagrams', async () => {
    await useDiagramManager.getState().newDiagram('First')
    const second = await useDiagramManager.getState().newDiagram('Second')
    await useDiagramManager.getState().refreshList()
    expect(useDiagramManager.getState().list.length).toBe(2)

    await useDiagramManager.getState().rename('Renamed Second')
    expect(useDiagramManager.getState().name).toBe('Renamed Second')
    const rec = await diagramRepo.get(second)
    expect(rec?.name).toBe('Renamed Second')

    await useDiagramManager.getState().remove(second)
    const list = await diagramRepo.list()
    expect(list.find((d) => d.id === second)).toBeUndefined()
    // current should switch to the remaining diagram
    expect(useDiagramManager.getState().currentId).not.toBe(second)
  })

  it('creates a default diagram on first init when none exist', async () => {
    expect((await diagramRepo.list()).length).toBe(0)
    await useDiagramManager.getState().init()
    expect(useDiagramManager.getState().currentId).not.toBeNull()
    expect((await diagramRepo.list()).length).toBe(1)
  })
})
