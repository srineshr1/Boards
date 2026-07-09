import type { RelationshipKind, ShapeKind, Visibility } from '../types'

export interface AiSettings {
  apiKey: string
  baseUrl: string
  model: string
}

export type DiagramNodeKind =
  | 'classNode'
  | 'actor'
  | 'usecase'
  | 'boundary'
  | 'shape'
  | 'sticky'
  | 'text'

export interface DiagramMemberSpec {
  visibility?: Visibility
  text: string
}

export interface DiagramNodeSpec {
  id: string
  kind: DiagramNodeKind
  x?: number
  y?: number
  name?: string
  stereotype?: string
  attributes?: DiagramMemberSpec[]
  methods?: DiagramMemberSpec[]
  label?: string
  text?: string
  shape?: ShapeKind
  color?: string
  width?: number
  height?: number
}

export interface DiagramEdgeSpec {
  source: string
  target: string
  relationship: RelationshipKind
  label?: string
  sourceMultiplicity?: string
  targetMultiplicity?: string
}

export interface CreateDiagramArgs {
  mode?: 'replace' | 'append'
  name?: string
  nodes: DiagramNodeSpec[]
  edges?: DiagramEdgeSpec[]
}

export interface UpdateNodeSpec {
  id: string
  x?: number
  y?: number
  name?: string
  stereotype?: string
  attributes?: DiagramMemberSpec[]
  methods?: DiagramMemberSpec[]
  label?: string
  text?: string
  shape?: ShapeKind
  color?: string
  width?: number
  height?: number
}

export interface UpdateNodesArgs {
  nodes: UpdateNodeSpec[]
}

export interface ConnectNodesArgs {
  source: string
  target: string
  relationship: RelationshipKind
  label?: string
  sourceMultiplicity?: string
  targetMultiplicity?: string
}

export type ChatRole = 'system' | 'user' | 'assistant' | 'tool'

/** OpenAI-compatible chat message (including tool calls). */
export interface ChatMessage {
  role: ChatRole
  content: string | null
  name?: string
  tool_call_id?: string
  tool_calls?: ToolCall[]
}

export interface ToolCall {
  id: string
  type: 'function'
  function: {
    name: string
    arguments: string
  }
}

export interface ToolDefinition {
  type: 'function'
  function: {
    name: string
    description: string
    parameters: Record<string, unknown>
  }
}

/** UI-facing chat entry (simplified). */
export interface UiChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system' | 'tool'
  content: string
  toolName?: string
}
