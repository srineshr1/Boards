import { describe, it, expect, beforeEach } from 'vitest'
import { importJSON, type DiagramFile } from './exportDiagram'
import { createNode } from '../nodeFactory'
import { useDiagramStore } from '../store/diagramStore'
import { useDiagramManager } from '../store/diagramManager'
import { db } from '../db/database'

function makeFile(obj: unknown): File {
  return new File([JSON.stringify(obj)], 'd.json', { type: 'application/json' })
}

describe('JSON import', () => {
  it('parses a valid diagram file and round-trips nodes/edges', async () => {
    const a = createNode('classNode', { x: 0, y: 0 })!
    const b = createNode('actor', { x: 10, y: 10 })!
    const file: DiagramFile = {
      app: 'boards',
      version: 1,
      name: 'Round Trip',
      nodes: [a, b],
      edges: [],
    }
    const parsed = await importJSON(makeFile(file))
    expect(parsed.name).toBe('Round Trip')
    expect(parsed.nodes).toHaveLength(2)
    expect(parsed.nodes[0].id).toBe(a.id)
  })

  it('rejects files without node/edge arrays', async () => {
    await expect(importJSON(makeFile({ foo: 'bar' }))).rejects.toThrow()
  })

  it('defaults the name when missing', async () => {
    const parsed = await importJSON(makeFile({ nodes: [], edges: [] }))
    expect(parsed.name).toBe('Imported Diagram')
  })
})

describe('importDiagram action', () => {
  beforeEach(async () => {
    await db.diagrams.clear()
    useDiagramStore.getState().clear()
    useDiagramManager.setState({ currentId: null, name: 'Untitled', list: [], ready: false })
    localStorage.clear()
  })

  it('creates a new diagram from imported content and loads it', async () => {
    const a = createNode('shape', { x: 0, y: 0 })!
    const id = await useDiagramManager.getState().importDiagram('Imported', [a], [])
    expect(useDiagramManager.getState().currentId).toBe(id)
    expect(useDiagramStore.getState().nodes).toHaveLength(1)
    expect(useDiagramManager.getState().name).toBe('Imported')
    // persisted
    const rec = await db.diagrams.get(id)
    expect(rec?.nodes).toHaveLength(1)
  })
})
