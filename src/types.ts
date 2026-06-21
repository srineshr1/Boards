import type { Node, Edge } from '@xyflow/react'

// ---- Node kinds -----------------------------------------------------------

export type ShapeKind = 'rectangle' | 'ellipse' | 'diamond'

export interface ShapeNodeData {
  label: string
  shape: ShapeKind
  color: string // accent color key or hex
  [key: string]: unknown
}

export interface TextNodeData {
  text: string
  [key: string]: unknown
}

export interface StickyNodeData {
  text: string
  color: string
  [key: string]: unknown
}

export interface ActorNodeData {
  label: string
  [key: string]: unknown
}

export interface UseCaseNodeData {
  label: string
  color: string
  [key: string]: unknown
}

export interface BoundaryNodeData {
  label: string
  [key: string]: unknown
}

export type Visibility = '+' | '-' | '#' | '~'

export interface ClassMember {
  id: string
  visibility: Visibility
  text: string
}

export interface ClassNodeData {
  name: string
  stereotype?: string
  attributes: ClassMember[]
  methods: ClassMember[]
  color: string
  [key: string]: unknown
}

// ---- Edge kinds -----------------------------------------------------------

export type RelationshipKind =
  | 'association'
  | 'include'
  | 'extend'
  | 'generalization'
  | 'aggregation'
  | 'composition'
  | 'dependency'

export interface EdgeData {
  label?: string
  relationship: RelationshipKind
  color: string
  sourceMultiplicity?: string
  targetMultiplicity?: string
  [key: string]: unknown
}

// ---- App node/edge aliases ------------------------------------------------

export type AppNode = Node
export type AppEdge = Edge<EdgeData>

export type NodeKind =
  | 'shape'
  | 'text'
  | 'sticky'
  | 'actor'
  | 'usecase'
  | 'boundary'
  | 'classNode'
