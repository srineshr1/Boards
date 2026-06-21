import Dexie, { type Table } from 'dexie'
import type { AppEdge, AppNode } from '../types'

export interface DiagramRecord {
  id: string
  name: string
  nodes: AppNode[]
  edges: AppEdge[]
  createdAt: number
  updatedAt: number
}

export type DiagramMeta = Pick<DiagramRecord, 'id' | 'name' | 'createdAt' | 'updatedAt'>

class BoardsDB extends Dexie {
  diagrams!: Table<DiagramRecord, string>

  constructor() {
    super('boards-db')
    this.version(1).stores({
      // primary key id; secondary indexes on updatedAt and name
      diagrams: 'id, updatedAt, name',
    })
  }
}

export const db = new BoardsDB()

/** Strip non-serialisable / volatile fields before persisting. */
function cleanNode(n: AppNode): AppNode {
  const { selected, dragging, ...rest } = n as AppNode & {
    selected?: boolean
    dragging?: boolean
  }
  return rest as AppNode
}

function cleanEdge(e: AppEdge): AppEdge {
  const { selected, ...rest } = e as AppEdge & { selected?: boolean }
  return rest as AppEdge
}

export const diagramRepo = {
  async list(): Promise<DiagramMeta[]> {
    const all = await db.diagrams.orderBy('updatedAt').reverse().toArray()
    return all.map(({ id, name, createdAt, updatedAt }) => ({
      id,
      name,
      createdAt,
      updatedAt,
    }))
  },

  async get(id: string): Promise<DiagramRecord | undefined> {
    return db.diagrams.get(id)
  },

  async save(record: DiagramRecord): Promise<void> {
    await db.diagrams.put({
      ...record,
      nodes: record.nodes.map(cleanNode),
      edges: record.edges.map(cleanEdge),
    })
  },

  async rename(id: string, name: string): Promise<void> {
    await db.diagrams.update(id, { name, updatedAt: Date.now() })
  },

  async remove(id: string): Promise<void> {
    await db.diagrams.delete(id)
  },
}
