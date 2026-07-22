import type { AppEdge, AppNode, ClassMember, Visibility } from '../types'
import { nextId } from '../store/diagramStore'
import { RELATIONSHIP_STYLES } from '../components/edges/relationshipStyles'
import { DEFAULT_TEXT_STYLE } from '../lib/textStyle'
import type {
  CreateDiagramArgs,
  DiagramEdgeSpec,
  DiagramMemberSpec,
  DiagramNodeSpec,
} from './types'

const SHAPE_COLORS: Record<string, string> = {
  rectangle: '#a855f7',
  ellipse: '#3b82f6',
  diamond: '#f97316',
}

const DEFAULTS: Record<
  string,
  { width: number; height?: number; color?: string }
> = {
  shape: { width: 160, height: 90 },
  sticky: { width: 170, height: 170, color: '#eab308' },
  actor: { width: 70, height: 110 },
  usecase: { width: 160, height: 90, color: '#a855f7' },
  boundary: { width: 360, height: 280 },
  classNode: { width: 200, color: '#22c55e' },
}

const VIS: Visibility[] = ['+', '-', '#', '~']

function normalizeVisibility(v?: string): Visibility {
  if (v && (VIS as string[]).includes(v)) return v as Visibility
  return '+'
}

function toMembers(list: DiagramMemberSpec[] | undefined, fallback: ClassMember[]): ClassMember[] {
  if (!list || list.length === 0) return fallback
  return list.map((m) => ({
    id: nextId('m'),
    visibility: normalizeVisibility(m.visibility),
    text: m.text || '',
  }))
}

/** Assign grid positions for nodes missing x/y. */
export function applyAutoLayout(nodes: DiagramNodeSpec[]): DiagramNodeSpec[] {
  const missing = nodes.filter((n) => n.x == null || n.y == null)
  if (missing.length === 0) return nodes

  const cols = Math.max(1, Math.ceil(Math.sqrt(nodes.length)))
  const gapX = 240
  const gapY = 200
  let idx = 0

  return nodes.map((n) => {
    if (n.x != null && n.y != null) return n
    const col = idx % cols
    const row = Math.floor(idx / cols)
    idx++
    return { ...n, x: 80 + col * gapX, y: 80 + row * gapY }
  })
}

// ---- Semantic auto-layout -------------------------------------------------

const LAYOUT = {
  actorW: 72,
  actorH: 112,
  actorGap: 48,
  actorX: 40,
  ucW: 180,
  ucH: 96,
  ucGapX: 44,
  ucGapY: 44,
  pad: 48,
  titleSpace: 44,
  boundaryGap: 150,
  classW: 210,
  classGapX: 90,
  classGapY: 80,
} as const

type Pos = { x: number; y: number; width?: number; height?: number }

function estClassHeight(n: DiagramNodeSpec): number {
  const attrs = n.attributes?.length ?? 1
  const methods = n.methods?.length ?? 1
  return 64 + (attrs + methods) * 26 + 16
}

/** Actors in a left column, a boundary sized to wrap the use-case grid. */
function layoutUseCase(nodes: DiagramNodeSpec[]): Map<string, Pos> {
  const L = LAYOUT
  const pos = new Map<string, Pos>()
  const actors = nodes.filter((n) => n.kind === 'actor')
  const useCases = nodes.filter((n) => n.kind === 'usecase')
  const boundaries = nodes.filter((n) => n.kind === 'boundary')
  const others = nodes.filter(
    (n) => !['actor', 'usecase', 'boundary'].includes(n.kind),
  )

  const cols = useCases.length <= 3 ? 1 : useCases.length <= 8 ? 2 : 3
  const rows = Math.max(1, Math.ceil(useCases.length / cols))
  const interiorW = cols * L.ucW + (cols - 1) * L.ucGapX
  const interiorH = rows * L.ucH + (rows - 1) * L.ucGapY

  const boundaryX = L.actorX + L.actorW + L.boundaryGap
  const boundaryY = 40
  const boundaryW = interiorW + L.pad * 2
  const boundaryH = interiorH + L.pad * 2 + L.titleSpace

  boundaries.forEach((b, i) => {
    pos.set(b.id, {
      x: i === 0 ? boundaryX : boundaryX + boundaryW + 80,
      y: boundaryY,
      width: boundaryW,
      height: boundaryH,
    })
  })

  const ucStartX = boundaryX + L.pad
  const ucStartY = boundaryY + L.titleSpace + L.pad
  useCases.forEach((u, i) => {
    pos.set(u.id, {
      x: ucStartX + (i % cols) * (L.ucW + L.ucGapX),
      y: ucStartY + Math.floor(i / cols) * (L.ucH + L.ucGapY),
      width: L.ucW,
      height: L.ucH,
    })
  })

  // Actors: left column, vertically centered against the boundary block.
  const blockH = boundaries.length ? boundaryH : interiorH + L.titleSpace + L.pad * 2
  const totalActorsH =
    actors.length * L.actorH + Math.max(0, actors.length - 1) * L.actorGap
  const startY = Math.max(40, boundaryY + (blockH - totalActorsH) / 2)
  actors.forEach((a, i) => {
    pos.set(a.id, {
      x: L.actorX,
      y: startY + i * (L.actorH + L.actorGap),
      width: L.actorW,
      height: L.actorH,
    })
  })

  const bottom = Math.max(boundaryY + blockH, startY + totalActorsH) + 80
  others.forEach((o, i) => pos.set(o.id, { x: L.actorX + i * 220, y: bottom }))
  return pos
}

/** Classes in a grid with generous, overlap-free spacing. */
function layoutClasses(nodes: DiagramNodeSpec[]): Map<string, Pos> {
  const L = LAYOUT
  const pos = new Map<string, Pos>()
  const classes = nodes.filter((n) => n.kind === 'classNode')
  const others = nodes.filter((n) => n.kind !== 'classNode')
  const n = classes.length
  const cols = n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 4

  let rowY = 40
  let rowMaxH = 0
  classes.forEach((c, i) => {
    const col = i % cols
    if (col === 0 && i > 0) {
      rowY += rowMaxH + L.classGapY
      rowMaxH = 0
    }
    pos.set(c.id, { x: 40 + col * (L.classW + L.classGapX), y: rowY, width: L.classW })
    rowMaxH = Math.max(rowMaxH, estClassHeight(c))
  })

  const bottom = rowY + rowMaxH + 80
  others.forEach((o, i) => pos.set(o.id, { x: 40 + i * 220, y: bottom }))
  return pos
}

/**
 * Own the geometry for whole diagrams. The model chooses the nodes/edges; the
 * app decides positions so the result is always clean. Falls back to a grid
 * for freeform-only diagrams.
 */
export function layoutDiagram(nodes: DiagramNodeSpec[]): DiagramNodeSpec[] {
  const has = (k: string) => nodes.some((n) => n.kind === k)
  const isUseCase = has('actor') || has('usecase') || has('boundary')
  const isClass = !isUseCase && has('classNode')

  if (!isUseCase && !isClass) return applyAutoLayout(nodes)

  const pos = isUseCase ? layoutUseCase(nodes) : layoutClasses(nodes)
  return nodes.map((n) => {
    const p = pos.get(n.id)
    if (!p) return n
    return { ...n, x: p.x, y: p.y, width: p.width ?? n.width, height: p.height ?? n.height }
  })
}

export function buildNode(spec: DiagramNodeSpec): AppNode {
  const id = spec.id
  const x = spec.x ?? 100
  const y = spec.y ?? 100
  const defaults = DEFAULTS[spec.kind] ?? { width: 160, height: 90 }
  const text = { ...DEFAULT_TEXT_STYLE }

  switch (spec.kind) {
    case 'classNode':
      return {
        id,
        type: 'classNode',
        position: { x, y },
        data: {
          name: spec.name || spec.label || 'Class',
          stereotype: spec.stereotype,
          attributes: toMembers(spec.attributes, [
            { id: nextId('m'), visibility: '+', text: 'field: Type' },
          ]),
          methods: toMembers(spec.methods, [
            { id: nextId('m'), visibility: '+', text: 'method(): void' },
          ]),
          color: spec.color ?? defaults.color ?? '#22c55e',
          ...text,
        },
        width: spec.width ?? defaults.width,
      }
    case 'actor':
      return {
        id,
        type: 'actor',
        position: { x, y },
        data: { label: spec.label || spec.name || 'Actor', ...text },
        width: spec.width ?? defaults.width,
        height: spec.height ?? defaults.height,
      }
    case 'usecase':
      return {
        id,
        type: 'usecase',
        position: { x, y },
        data: {
          label: spec.label || spec.name || 'Use Case',
          color: spec.color ?? defaults.color ?? '#a855f7',
          ...text,
        },
        width: spec.width ?? defaults.width,
        height: spec.height ?? defaults.height,
      }
    case 'boundary':
      return {
        id,
        type: 'boundary',
        position: { x, y },
        data: { label: spec.label || spec.name || 'System', ...text },
        width: spec.width ?? defaults.width,
        height: spec.height ?? defaults.height,
        zIndex: -1,
      }
    case 'shape': {
      const shape = spec.shape ?? 'rectangle'
      return {
        id,
        type: 'shape',
        position: { x, y },
        data: {
          label: spec.label || '',
          shape,
          color: spec.color ?? SHAPE_COLORS[shape] ?? '#a855f7',
          ...text,
        },
        width: spec.width ?? defaults.width,
        height: spec.height ?? defaults.height,
      }
    }
    case 'sticky':
      return {
        id,
        type: 'sticky',
        position: { x, y },
        data: {
          text: spec.text || spec.label || '',
          color: spec.color ?? defaults.color ?? '#eab308',
          ...text,
        },
        width: spec.width ?? defaults.width,
        height: spec.height ?? defaults.height,
      }
    case 'text':
      return {
        id,
        type: 'text',
        position: { x, y },
        data: { text: spec.text || spec.label || '', ...text },
      }
    default: {
      const _exhaustive: never = spec.kind
      throw new Error(`Unknown node kind: ${_exhaustive}`)
    }
  }
}

export function buildEdge(spec: DiagramEdgeSpec): AppEdge {
  const relationship = spec.relationship
  const style = RELATIONSHIP_STYLES[relationship]
  if (!style) {
    throw new Error(`Unknown relationship: ${relationship}`)
  }
  return {
    id: nextId('e'),
    source: spec.source,
    target: spec.target,
    type: 'relationship',
    data: {
      relationship,
      color: style.defaultColor,
      label: spec.label,
      sourceMultiplicity: spec.sourceMultiplicity,
      targetMultiplicity: spec.targetMultiplicity,
    },
  }
}

export function buildDiagram(args: CreateDiagramArgs): {
  nodes: AppNode[]
  edges: AppEdge[]
} {
  if (!Array.isArray(args.nodes)) {
    throw new Error('create_diagram requires a nodes array')
  }

  const laidOut = layoutDiagram(args.nodes)
  const ids = new Set<string>()
  for (const n of laidOut) {
    if (!n.id || typeof n.id !== 'string') {
      throw new Error('Each node must have a string id')
    }
    if (ids.has(n.id)) {
      throw new Error(`Duplicate node id: ${n.id}`)
    }
    ids.add(n.id)
    if (!n.kind) throw new Error(`Node ${n.id} is missing kind`)
  }

  const nodes = laidOut.map(buildNode)
  const edges: AppEdge[] = []
  for (const e of args.edges ?? []) {
    if (!ids.has(e.source)) {
      throw new Error(`Edge source "${e.source}" not found in nodes`)
    }
    if (!ids.has(e.target)) {
      throw new Error(`Edge target "${e.target}" not found in nodes`)
    }
    edges.push(buildEdge(e))
  }

  return { nodes, edges }
}
