import { useDiagramStore, nextId } from '../store/diagramStore'
import { useDiagramManager } from '../store/diagramManager'
import { RELATIONSHIP_STYLES } from '../components/edges/relationshipStyles'
import type { AppEdge, AppNode, ClassMember, RelationshipKind, Visibility } from '../types'
import { applyAutoLayout, buildDiagram, buildEdge, buildNode } from './diagramBuilder'
import type {
  ConnectNodesArgs,
  CreateDiagramArgs,
  DiagramMemberSpec,
  ToolDefinition,
  UpdateNodesArgs,
  UpdateNodeSpec,
} from './types'

const RELATIONSHIPS: RelationshipKind[] = [
  'association',
  'include',
  'extend',
  'generalization',
  'aggregation',
  'composition',
  'dependency',
]

const NODE_KINDS = [
  'classNode',
  'actor',
  'usecase',
  'boundary',
  'shape',
  'sticky',
  'text',
] as const

const memberSchema = {
  type: 'object',
  properties: {
    visibility: { type: 'string', enum: ['+', '-', '#', '~'] },
    text: { type: 'string' },
  },
  required: ['text'],
  additionalProperties: false,
}

const nodeSpecSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', description: 'Stable id referenced by edges' },
    kind: { type: 'string', enum: [...NODE_KINDS] },
    x: { type: 'number' },
    y: { type: 'number' },
    name: { type: 'string', description: 'Class name' },
    stereotype: { type: 'string' },
    attributes: { type: 'array', items: memberSchema },
    methods: { type: 'array', items: memberSchema },
    label: { type: 'string' },
    text: { type: 'string' },
    shape: { type: 'string', enum: ['rectangle', 'ellipse', 'diamond'] },
    color: { type: 'string' },
    width: { type: 'number' },
    height: { type: 'number' },
  },
  required: ['id', 'kind'],
  additionalProperties: false,
}

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'get_diagram',
      description:
        'Read the current diagram: node ids, kinds, labels, and edges. Call before refining an existing diagram.',
      parameters: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_diagram',
      description:
        'Create a UML or whiteboard diagram from a structured spec. Prefer mode "replace" for a new diagram from a description, or "append" to add elements to the current canvas.',
      parameters: {
        type: 'object',
        properties: {
          mode: {
            type: 'string',
            enum: ['replace', 'append'],
            description: 'replace (default) clears canvas first; append merges in',
          },
          name: {
            type: 'string',
            description: 'Optional new diagram title',
          },
          nodes: {
            type: 'array',
            items: nodeSpecSchema,
            description: 'Nodes to place on the canvas',
          },
          edges: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                source: { type: 'string' },
                target: { type: 'string' },
                relationship: { type: 'string', enum: RELATIONSHIPS },
                label: { type: 'string' },
                sourceMultiplicity: { type: 'string' },
                targetMultiplicity: { type: 'string' },
              },
              required: ['source', 'target', 'relationship'],
              additionalProperties: false,
            },
          },
        },
        required: ['nodes'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_nodes',
      description: 'Update existing nodes by id (labels, class members, position, color).',
      parameters: {
        type: 'object',
        properties: {
          nodes: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                x: { type: 'number' },
                y: { type: 'number' },
                name: { type: 'string' },
                stereotype: { type: 'string' },
                attributes: { type: 'array', items: memberSchema },
                methods: { type: 'array', items: memberSchema },
                label: { type: 'string' },
                text: { type: 'string' },
                shape: { type: 'string', enum: ['rectangle', 'ellipse', 'diamond'] },
                color: { type: 'string' },
                width: { type: 'number' },
                height: { type: 'number' },
              },
              required: ['id'],
              additionalProperties: false,
            },
          },
        },
        required: ['nodes'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'connect_nodes',
      description: 'Add a single UML relationship edge between two existing nodes.',
      parameters: {
        type: 'object',
        properties: {
          source: { type: 'string' },
          target: { type: 'string' },
          relationship: { type: 'string', enum: RELATIONSHIPS },
          label: { type: 'string' },
          sourceMultiplicity: { type: 'string' },
          targetMultiplicity: { type: 'string' },
        },
        required: ['source', 'target', 'relationship'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'clear_diagram',
      description: 'Clear all nodes and edges from the canvas (undoable).',
      parameters: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
    },
  },
]

function nodeSummary(n: AppNode) {
  const data = n.data as Record<string, unknown>
  return {
    id: n.id,
    kind: n.type,
    x: Math.round(n.position.x),
    y: Math.round(n.position.y),
    name: data.name,
    label: data.label,
    text: typeof data.text === 'string' ? data.text.slice(0, 80) : undefined,
    stereotype: data.stereotype,
    attributes: Array.isArray(data.attributes)
      ? (data.attributes as ClassMember[]).map((m) => `${m.visibility}${m.text}`)
      : undefined,
    methods: Array.isArray(data.methods)
      ? (data.methods as ClassMember[]).map((m) => `${m.visibility}${m.text}`)
      : undefined,
  }
}

function edgeSummary(e: AppEdge) {
  return {
    id: e.id,
    source: e.source,
    target: e.target,
    relationship: e.data?.relationship,
    label: e.data?.label,
    sourceMultiplicity: e.data?.sourceMultiplicity,
    targetMultiplicity: e.data?.targetMultiplicity,
  }
}

function getDiagram(): string {
  const { nodes, edges } = useDiagramStore.getState()
  return JSON.stringify(
    {
      nodeCount: nodes.length,
      edgeCount: edges.length,
      nodes: nodes.map(nodeSummary),
      edges: edges.map(edgeSummary),
    },
    null,
    2,
  )
}

function toMembers(list: DiagramMemberSpec[] | undefined): ClassMember[] | undefined {
  if (!list) return undefined
  return list.map((m) => ({
    id: nextId('m'),
    visibility: (['+', '-', '#', '~'].includes(m.visibility ?? '')
      ? m.visibility
      : '+') as Visibility,
    text: m.text || '',
  }))
}

function createDiagram(args: CreateDiagramArgs): string {
  const mode = args.mode ?? 'replace'

  if (args.name?.trim()) {
    void useDiagramManager.getState().rename(args.name.trim())
  }

  const store = useDiagramStore.getState()

  if (mode === 'append') {
    if (!Array.isArray(args.nodes)) {
      throw new Error('create_diagram requires a nodes array')
    }

    const existing = store.nodes
    const existingIds = new Set(existing.map((n) => n.id))
    const idMap = new Map<string, string>()

    // Edges may reference existing canvas nodes, so do not require all endpoints in args.nodes.
    const laidOut = applyAutoLayout(args.nodes)
    const newNodes: AppNode[] = laidOut.map((spec) => {
      const built = buildNode(spec)
      if (!existingIds.has(built.id)) {
        idMap.set(built.id, built.id)
        return built
      }
      const remapped = `${built.id}_${nextId('n')}`
      idMap.set(built.id, remapped)
      return { ...built, id: remapped }
    })

    const canvasIds = new Set([...existingIds, ...newNodes.map((n) => n.id)])

    const resolveEndpoint = (ref: string): string => {
      // Prefer existing canvas id when the ref already lives there and was not remapped as a new node.
      if (existingIds.has(ref) && !idMap.has(ref)) return ref
      if (idMap.has(ref)) return idMap.get(ref)!
      if (canvasIds.has(ref)) return ref
      throw new Error(`Edge endpoint "${ref}" not found in nodes`)
    }

    const newEdges: AppEdge[] = []
    for (const e of args.edges ?? []) {
      newEdges.push(
        buildEdge({
          ...e,
          source: resolveEndpoint(e.source),
          target: resolveEndpoint(e.target),
        }),
      )
    }

    store.commit()
    useDiagramStore.setState({
      nodes: [...useDiagramStore.getState().nodes, ...newNodes],
      edges: [...useDiagramStore.getState().edges, ...newEdges],
    })

    return JSON.stringify({
      ok: true,
      mode: 'append',
      addedNodes: newNodes.length,
      addedEdges: newEdges.length,
      nodeIds: newNodes.map((n) => n.id),
    })
  }

  const built = buildDiagram(args)
  store.replaceDiagram(built.nodes, built.edges)
  return JSON.stringify({
    ok: true,
    mode: 'replace',
    nodeCount: built.nodes.length,
    edgeCount: built.edges.length,
    nodeIds: built.nodes.map((n) => n.id),
  })
}

function updateNodes(args: UpdateNodesArgs): string {
  if (!Array.isArray(args.nodes) || args.nodes.length === 0) {
    throw new Error('update_nodes requires a non-empty nodes array')
  }

  const store = useDiagramStore.getState()
  const missing: string[] = []
  for (const patch of args.nodes) {
    if (!store.nodes.find((n) => n.id === patch.id)) missing.push(patch.id)
  }
  if (missing.length) {
    throw new Error(`Nodes not found: ${missing.join(', ')}`)
  }

  store.commit()
  useDiagramStore.setState({
    nodes: useDiagramStore.getState().nodes.map((n) => {
      const patch = args.nodes.find((p) => p.id === n.id)
      if (!patch) return n
      return applyNodePatch(n, patch)
    }),
  })

  return JSON.stringify({
    ok: true,
    updated: args.nodes.map((n) => n.id),
  })
}

function applyNodePatch(node: AppNode, patch: UpdateNodeSpec): AppNode {
  const dataPatch: Record<string, unknown> = {}
  if (patch.name != null) dataPatch.name = patch.name
  if (patch.stereotype != null) dataPatch.stereotype = patch.stereotype
  if (patch.label != null) dataPatch.label = patch.label
  if (patch.text != null) dataPatch.text = patch.text
  if (patch.shape != null) dataPatch.shape = patch.shape
  if (patch.color != null) dataPatch.color = patch.color
  const attrs = toMembers(patch.attributes)
  if (attrs) dataPatch.attributes = attrs
  const methods = toMembers(patch.methods)
  if (methods) dataPatch.methods = methods

  return {
    ...node,
    position: {
      x: patch.x ?? node.position.x,
      y: patch.y ?? node.position.y,
    },
    width: patch.width ?? node.width,
    height: patch.height ?? node.height,
    data: { ...node.data, ...dataPatch },
  }
}

function connectNodes(args: ConnectNodesArgs): string {
  const { source, target, relationship } = args
  if (!RELATIONSHIPS.includes(relationship)) {
    throw new Error(`Invalid relationship: ${relationship}`)
  }
  const store = useDiagramStore.getState()
  const nodes = store.nodes
  if (!nodes.find((n) => n.id === source)) {
    throw new Error(`Source node not found: ${source}`)
  }
  if (!nodes.find((n) => n.id === target)) {
    throw new Error(`Target node not found: ${target}`)
  }

  store.commit()
  const edge: AppEdge = {
    id: nextId('e'),
    source,
    target,
    type: 'relationship',
    data: {
      relationship,
      color: RELATIONSHIP_STYLES[relationship].defaultColor,
      label: args.label,
      sourceMultiplicity: args.sourceMultiplicity,
      targetMultiplicity: args.targetMultiplicity,
    },
  }
  useDiagramStore.setState({
    edges: [...useDiagramStore.getState().edges, edge],
  })

  return JSON.stringify({ ok: true, edgeId: edge.id, source, target, relationship })
}

function clearDiagram(): string {
  useDiagramStore.getState().replaceDiagram([], [])
  return JSON.stringify({ ok: true, cleared: true })
}

export function executeTool(name: string, argsJson: string): string {
  let args: unknown = {}
  if (argsJson && argsJson.trim()) {
    try {
      args = JSON.parse(argsJson)
    } catch {
      throw new Error(`Invalid JSON arguments for ${name}`)
    }
  }

  switch (name) {
    case 'get_diagram':
      return getDiagram()
    case 'create_diagram':
      return createDiagram(args as CreateDiagramArgs)
    case 'update_nodes':
      return updateNodes(args as UpdateNodesArgs)
    case 'connect_nodes':
      return connectNodes(args as ConnectNodesArgs)
    case 'clear_diagram':
      return clearDiagram()
    default:
      throw new Error(`Unknown tool: ${name}`)
  }
}

