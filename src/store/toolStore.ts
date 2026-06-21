import { create } from 'zustand'
import type { RelationshipKind } from '../types'

export type ToolId =
  | 'select'
  | 'pan'
  | 'shape'
  | 'text'
  | 'sticky'
  | 'connector'
  | 'actor'
  | 'usecase'
  | 'boundary'
  | 'classNode'
  | 'frame'
  | 'image'

export interface ToolState {
  /** Currently active tool. 'select' is the default idle state. */
  activeTool: ToolId
  /** Default shape inserted when the shape tool is used. */
  shapeKind: 'rectangle' | 'ellipse' | 'diamond'
  /** Relationship applied to connections created while connecting. */
  connectorKind: RelationshipKind

  setTool: (tool: ToolId) => void
  setShapeKind: (kind: 'rectangle' | 'ellipse' | 'diamond') => void
  setConnectorKind: (kind: RelationshipKind) => void
  /** Reset back to the select tool (e.g. after placing a one-shot node). */
  resetTool: () => void
}

export const useToolStore = create<ToolState>((set) => ({
  activeTool: 'select',
  shapeKind: 'rectangle',
  connectorKind: 'association',

  setTool: (tool) => set({ activeTool: tool }),
  setShapeKind: (shapeKind) => set({ shapeKind }),
  setConnectorKind: (connectorKind) => set({ connectorKind }),
  resetTool: () => set({ activeTool: 'select' }),
}))
