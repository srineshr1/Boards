import { create } from 'zustand'
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type EdgeChange,
  type NodeChange,
} from '@xyflow/react'
import type { AppEdge, AppNode, RelationshipKind } from '../types'
import { RELATIONSHIP_STYLES } from '../components/edges/relationshipStyles'

let idCounter = 1
export function nextId(prefix = 'n'): string {
  return `${prefix}_${Date.now().toString(36)}_${idCounter++}`
}

interface Snapshot {
  nodes: AppNode[]
  edges: AppEdge[]
}

const HISTORY_LIMIT = 50

export interface DiagramState {
  nodes: AppNode[]
  edges: AppEdge[]
  selectedId: string | null
  past: Snapshot[]
  future: Snapshot[]

  onNodesChange: (changes: NodeChange[]) => void
  onEdgesChange: (changes: EdgeChange[]) => void
  onConnect: (connection: Connection) => void
  connect: (connection: Connection, relationship: RelationshipKind, color?: string) => void

  addNode: (node: AppNode) => void
  updateNodeData: (id: string, data: Record<string, unknown>) => void
  removeNode: (id: string) => void
  removeSelected: () => void
  duplicateNode: (id: string) => void
  updateEdgeData: (id: string, data: Record<string, unknown>) => void
  /**
   * Live-update an edge's midpoint bend offset without pushing history.
   * Pass `null` to clear the bend (edge reverts to an auto curve).
   * Call `commit()` once at drag start so the whole drag is one undo step.
   */
  setEdgeMidpoint: (id: string, offset: { x: number; y: number } | null) => void

  /** Push the current state onto the undo stack (call before a mutation). */
  commit: () => void
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean

  setSelected: (id: string | null) => void
  setNodes: (nodes: AppNode[]) => void
  setEdges: (edges: AppEdge[]) => void
  /**
   * Replace the full diagram in one undo step (keeps history).
   * Unlike setNodes/clear, does not wipe the undo stack.
   */
  replaceDiagram: (nodes: AppNode[], edges: AppEdge[]) => void
  clear: () => void
}

export const useDiagramStore = create<DiagramState>((set, get) => ({
  nodes: [],
  edges: [],
  selectedId: null,
  past: [],
  future: [],

  onNodesChange: (changes) =>
    set({ nodes: applyNodeChanges(changes, get().nodes) as AppNode[] }),

  onEdgesChange: (changes) =>
    set({ edges: applyEdgeChanges(changes, get().edges) as AppEdge[] }),

  onConnect: (connection) => get().connect(connection, 'association'),

  connect: (connection, relationship, color) => {
    get().commit()
    set({
      edges: addEdge(
        {
          ...connection,
          type: 'relationship',
          data: {
            relationship,
            color: color ?? RELATIONSHIP_STYLES[relationship].defaultColor,
          },
        },
        get().edges,
      ) as AppEdge[],
    })
  },

  addNode: (node) => {
    get().commit()
    set({
      nodes: [
        ...get().nodes.map((n) => ({ ...n, selected: false })),
        { ...node, selected: true },
      ],
      selectedId: node.id,
    })
  },

  updateNodeData: (id, data) => {
    get().commit()
    set({
      nodes: get().nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } } : n,
      ),
    })
  },

  removeNode: (id) => {
    get().commit()
    set({
      nodes: get().nodes.filter((n) => n.id !== id),
      edges: get().edges.filter((e) => e.source !== id && e.target !== id),
    })
  },

  removeSelected: () => {
    const selectedNodeIds = new Set(
      get().nodes.filter((n) => (n as { selected?: boolean }).selected).map((n) => n.id),
    )
    const selectedEdgeIds = new Set(
      get().edges.filter((e) => (e as { selected?: boolean }).selected).map((e) => e.id),
    )
    if (selectedNodeIds.size === 0 && selectedEdgeIds.size === 0) return
    get().commit()
    set({
      nodes: get().nodes.filter((n) => !selectedNodeIds.has(n.id)),
      edges: get().edges.filter(
        (e) =>
          !selectedEdgeIds.has(e.id) &&
          !selectedNodeIds.has(e.source) &&
          !selectedNodeIds.has(e.target),
      ),
    })
  },

  duplicateNode: (id) => {
    const node = get().nodes.find((n) => n.id === id)
    if (!node) return
    get().commit()
    const copy: AppNode = {
      ...node,
      id: nextId(),
      position: { x: node.position.x + 24, y: node.position.y + 24 },
      selected: true,
      data: JSON.parse(JSON.stringify(node.data)),
    }
    set({
      nodes: [...get().nodes.map((n) => ({ ...n, selected: false })), copy],
      selectedId: copy.id,
    })
  },

  updateEdgeData: (id, data) => {
    get().commit()
    set({
      edges: get().edges.map((e) =>
        e.id === id ? { ...e, data: { ...e.data, ...data } as AppEdge['data'] } : e,
      ),
    })
  },

  setEdgeMidpoint: (id, offset) =>
    set({
      edges: get().edges.map((e) => {
        if (e.id !== id) return e
        const data = { ...(e.data as object) } as AppEdge['data'] & {
          midpointOffset?: { x: number; y: number }
        }
        if (offset) data.midpointOffset = offset
        else delete data.midpointOffset
        return { ...e, data }
      }),
    }),

  commit: () =>
    set((s) => ({
      past: [...s.past, { nodes: s.nodes, edges: s.edges }].slice(-HISTORY_LIMIT),
      future: [],
    })),

  undo: () => {
    const { past, nodes, edges } = get()
    if (past.length === 0) return
    const previous = past[past.length - 1]
    set({
      past: past.slice(0, -1),
      future: [{ nodes, edges }, ...get().future].slice(0, HISTORY_LIMIT),
      nodes: previous.nodes,
      edges: previous.edges,
    })
  },

  redo: () => {
    const { future, nodes, edges } = get()
    if (future.length === 0) return
    const next = future[0]
    set({
      future: future.slice(1),
      past: [...get().past, { nodes, edges }].slice(-HISTORY_LIMIT),
      nodes: next.nodes,
      edges: next.edges,
    })
  },

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,

  setSelected: (id) => set({ selectedId: id }),
  setNodes: (nodes) => set({ nodes, past: [], future: [] }),
  setEdges: (edges) => set({ edges }),

  replaceDiagram: (nodes, edges) => {
    get().commit()
    set({ nodes, edges, selectedId: null })
  },

  clear: () => set({ nodes: [], edges: [], selectedId: null, past: [], future: [] }),
}))
