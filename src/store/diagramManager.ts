import { create } from 'zustand'
import { diagramRepo, type DiagramMeta, type DiagramRecord } from '../db/database'
import { useDiagramStore } from './diagramStore'
import type { AppEdge, AppNode } from '../types'

const LAST_ID_KEY = 'boards:last-diagram-id'

function newId(): string {
  return `d_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

export interface DiagramManagerState {
  currentId: string | null
  name: string
  list: DiagramMeta[]
  ready: boolean

  init: () => Promise<void>
  refreshList: () => Promise<void>
  newDiagram: (name?: string) => Promise<string>
  open: (id: string) => Promise<void>
  rename: (name: string) => Promise<void>
  remove: (id: string) => Promise<void>
  save: () => Promise<void>
  importDiagram: (name: string, nodes: AppNode[], edges: AppEdge[]) => Promise<string>
}

function loadIntoCanvas(record: DiagramRecord) {
  useDiagramStore.getState().setNodes(record.nodes)
  useDiagramStore.getState().setEdges(record.edges)
  useDiagramStore.getState().setSelected(null)
}

export const useDiagramManager = create<DiagramManagerState>((set, get) => ({
  currentId: null,
  name: 'Untitled Diagram',
  list: [],
  ready: false,

  init: async () => {
    try {
      const list = await diagramRepo.list()
      const lastId =
        typeof localStorage !== 'undefined' ? localStorage.getItem(LAST_ID_KEY) : null

      const target = list.find((d) => d.id === lastId) ?? list[0]

      if (!target) {
        await get().newDiagram('Untitled Diagram')
      } else {
        await get().open(target.id)
      }
    } catch (err) {
      console.error('Failed to load diagrams', err)
      // Still allow the canvas to be used even if persistence is unavailable.
      useDiagramStore.getState().setNodes([])
      useDiagramStore.getState().setEdges([])
      set({ currentId: null, name: 'Untitled Diagram', list: [] })
    } finally {
      set({ ready: true })
    }
  },

  refreshList: async () => {
    set({ list: await diagramRepo.list() })
  },

  newDiagram: async (name = 'Untitled Diagram') => {
    const now = Date.now()
    const id = newId()
    const record: DiagramRecord = {
      id,
      name,
      nodes: [],
      edges: [],
      createdAt: now,
      updatedAt: now,
    }
    await diagramRepo.save(record)
    loadIntoCanvas(record)
    if (typeof localStorage !== 'undefined') localStorage.setItem(LAST_ID_KEY, id)
    set({ currentId: id, name })
    await get().refreshList()
    return id
  },

  open: async (id) => {
    const record = await diagramRepo.get(id)
    if (!record) return
    loadIntoCanvas(record)
    if (typeof localStorage !== 'undefined') localStorage.setItem(LAST_ID_KEY, id)
    set({ currentId: id, name: record.name })
    await get().refreshList()
  },

  rename: async (name) => {
    const { currentId } = get()
    if (!currentId) return
    await diagramRepo.rename(currentId, name)
    set({ name })
    await get().refreshList()
  },

  remove: async (id) => {
    await diagramRepo.remove(id)
    const { currentId } = get()
    await get().refreshList()
    if (id === currentId) {
      const next = get().list[0]
      if (next) await get().open(next.id)
      else await get().newDiagram('Untitled Diagram')
    }
  },

  save: async () => {
    const { currentId, name } = get()
    if (!currentId) return
    const existing = await diagramRepo.get(currentId)
    await diagramRepo.save({
      id: currentId,
      name,
      nodes: useDiagramStore.getState().nodes,
      edges: useDiagramStore.getState().edges,
      createdAt: existing?.createdAt ?? Date.now(),
      updatedAt: Date.now(),
    })
  },

  importDiagram: async (name, nodes, edges) => {
    const now = Date.now()
    const id = newId()
    const record: DiagramRecord = {
      id,
      name,
      nodes,
      edges,
      createdAt: now,
      updatedAt: now,
    }
    await diagramRepo.save(record)
    loadIntoCanvas(record)
    if (typeof localStorage !== 'undefined') localStorage.setItem(LAST_ID_KEY, id)
    set({ currentId: id, name })
    await get().refreshList()
    return id
  },
}))
