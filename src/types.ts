import type { Node, Edge } from '@xyflow/react'

// ---- Text style -----------------------------------------------------------

export type TextAlign = 'left' | 'center' | 'right'
export type VerticalAlign = 'top' | 'middle' | 'bottom'

export interface TextStyle {
  textAlign: TextAlign
  verticalAlign: VerticalAlign
  fontSize: number
}

// ---- Node kinds -----------------------------------------------------------

export type ShapeKind = 'rectangle' | 'ellipse' | 'diamond'

export interface ShapeNodeData extends TextStyle {
  label: string
  shape: ShapeKind
  color: string
  [key: string]: unknown
}

export interface TextNodeData extends TextStyle {
  text: string
  [key: string]: unknown
}

export interface StickyNodeData extends TextStyle {
  text: string
  color: string
  [key: string]: unknown
}

export interface ActorNodeData extends TextStyle {
  label: string
  [key: string]: unknown
}

export interface UseCaseNodeData extends TextStyle {
  label: string
  color: string
  [key: string]: unknown
}

export interface BoundaryNodeData extends TextStyle {
  label: string
  [key: string]: unknown
}

export type Visibility = '+' | '-' | '#' | '~'

export interface ClassMember {
  id: string
  visibility: Visibility
  text: string
}

export interface ClassNodeData extends TextStyle {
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
  /**
   * User-controlled bend for the edge, stored as an offset (in flow units)
   * from the midpoint of the two node centers. When present the edge routes
   * through this point so its path can be shaped by dragging the middle.
   */
  midpointOffset?: { x: number; y: number }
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
