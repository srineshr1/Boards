import { describe, it, expect, beforeEach } from 'vitest'
import { useDiagramStore } from '../../store/diagramStore'
import { createNode } from '../../nodeFactory'
import {
  RELATIONSHIP_STYLES,
  RELATIONSHIP_LABELS,
} from './relationshipStyles'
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
})
