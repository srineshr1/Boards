import { Position, type InternalNode, type Node } from '@xyflow/react'

export interface Pt {
  x: number
  y: number
}

/** How an edge endpoint should hug a node's outline. */
export type NodeShape = 'rect' | 'ellipse'

function isMeasured(node?: InternalNode<Node>): boolean {
  return !!node && (node.measured.width ?? 0) > 0 && (node.measured.height ?? 0) > 0
}

/** Absolute center of a measured node. */
export function nodeCenter(node: InternalNode<Node>): Pt {
  return {
    x: node.internals.positionAbsolute.x + (node.measured.width ?? 0) / 2,
    y: node.internals.positionAbsolute.y + (node.measured.height ?? 0) / 2,
  }
}

/**
 * Point on a rectangle's border along the ray from its center toward `target`.
 * The point is clamped to the nearest border the ray crosses.
 */
function rectBoundary(node: InternalNode<Node>, target: Pt): Pt {
  const w = (node.measured.width ?? 0) / 2
  const h = (node.measured.height ?? 0) / 2
  const cx = node.internals.positionAbsolute.x + w
  const cy = node.internals.positionAbsolute.y + h
  const dx = target.x - cx
  const dy = target.y - cy
  if (dx === 0 && dy === 0) return { x: cx, y: cy }
  // Scale the ray so the longest axis-relative component reaches the border.
  const scale = 1 / Math.max(Math.abs(dx) / (w || 1), Math.abs(dy) / (h || 1))
  return { x: cx + dx * scale, y: cy + dy * scale }
}

/**
 * Point on an ellipse's outline along the ray from its center toward `target`.
 * For an ellipse with semi-axes (a, b): a point on the ray (dx, dy) satisfies
 * (t·dx/a)² + (t·dy/b)² = 1, giving the scale `t` below.
 */
function ellipseBoundary(node: InternalNode<Node>, target: Pt): Pt {
  const a = (node.measured.width ?? 0) / 2
  const b = (node.measured.height ?? 0) / 2
  const cx = node.internals.positionAbsolute.x + a
  const cy = node.internals.positionAbsolute.y + b
  const dx = target.x - cx
  const dy = target.y - cy
  if (dx === 0 && dy === 0) return { x: cx, y: cy }
  const t = 1 / Math.sqrt((dx * dx) / (a * a || 1) + (dy * dy) / (b * b || 1))
  return { x: cx + dx * t, y: cy + dy * t }
}

/** Boundary point of a node (shape-aware) along the ray toward `target`. */
export function nodeBoundary(node: InternalNode<Node>, target: Pt, shape: NodeShape): Pt {
  return shape === 'ellipse' ? ellipseBoundary(node, target) : rectBoundary(node, target)
}

/** Which side of the node the boundary point sits on (for bezier curvature). */
function edgeSide(node: InternalNode<Node>, p: Pt): Position {
  const x = node.internals.positionAbsolute.x
  const y = node.internals.positionAbsolute.y
  const w = node.measured.width ?? 0
  const h = node.measured.height ?? 0
  const dl = Math.abs(p.x - x)
  const dr = Math.abs(p.x - (x + w))
  const dt = Math.abs(p.y - y)
  const db = Math.abs(p.y - (y + h))
  const min = Math.min(dl, dr, dt, db)
  if (min === dt) return Position.Top
  if (min === db) return Position.Bottom
  if (min === dl) return Position.Left
  return Position.Right
}

export interface FloatingEndpoints {
  sx: number
  sy: number
  tx: number
  ty: number
  sourcePos: Position
  targetPos: Position
}

export interface FloatingOptions {
  sourceShape?: NodeShape
  targetShape?: NodeShape
  /**
   * Optional waypoint the edge should route through. When set, each endpoint
   * hugs its node's outline in the direction of this point rather than toward
   * the other node's center.
   */
  via?: Pt | null
}

/**
 * Endpoints for a floating edge: each attaches to the outline point of its
 * node that faces the other node (or the `via` waypoint when provided), plus
 * the side it exits (for bezier curves). Returns null until both nodes are
 * measured.
 */
export function getFloatingEndpoints(
  source?: InternalNode<Node>,
  target?: InternalNode<Node>,
  opts: FloatingOptions = {},
): FloatingEndpoints | null {
  if (!isMeasured(source) || !isMeasured(target)) return null
  const sc = nodeCenter(source!)
  const tc = nodeCenter(target!)
  const via = opts.via ?? null
  const sp = nodeBoundary(source!, via ?? tc, opts.sourceShape ?? 'rect')
  const tp = nodeBoundary(target!, via ?? sc, opts.targetShape ?? 'rect')
  return {
    sx: sp.x,
    sy: sp.y,
    tx: tp.x,
    ty: tp.y,
    sourcePos: edgeSide(source!, sp),
    targetPos: edgeSide(target!, tp),
  }
}
