import { Position, type InternalNode, type Node } from '@xyflow/react'

interface Pt {
  x: number
  y: number
}

function isMeasured(node?: InternalNode<Node>): boolean {
  return !!node && (node.measured.width ?? 0) > 0 && (node.measured.height ?? 0) > 0
}

/**
 * Intersection of the center→center line with `node`'s rectangle boundary.
 * Adapted from the React Flow "floating edges" example.
 */
function intersection(node: InternalNode<Node>, other: InternalNode<Node>): Pt {
  const w = (node.measured.width ?? 0) / 2
  const h = (node.measured.height ?? 0) / 2
  const x2 = node.internals.positionAbsolute.x + w
  const y2 = node.internals.positionAbsolute.y + h
  const x1 = other.internals.positionAbsolute.x + (other.measured.width ?? 0) / 2
  const y1 = other.internals.positionAbsolute.y + (other.measured.height ?? 0) / 2

  const xx1 = (x1 - x2) / (2 * w) - (y1 - y2) / (2 * h)
  const yy1 = (x1 - x2) / (2 * w) + (y1 - y2) / (2 * h)
  const a = 1 / (Math.abs(xx1) + Math.abs(yy1) || 1)
  const xx3 = a * xx1
  const yy3 = a * yy1
  return { x: w * (xx3 + yy3) + x2, y: h * (-xx3 + yy3) + y2 }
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

/**
 * Endpoints for a floating edge: each attaches to the boundary point of its
 * node that faces the other node, plus the side it exits (for bezier curves).
 * Returns null until both nodes are measured.
 */
export function getFloatingEndpoints(
  source?: InternalNode<Node>,
  target?: InternalNode<Node>,
): { sx: number; sy: number; tx: number; ty: number; sourcePos: Position; targetPos: Position } | null {
  if (!isMeasured(source) || !isMeasured(target)) return null
  const sp = intersection(source!, target!)
  const tp = intersection(target!, source!)
  return {
    sx: sp.x,
    sy: sp.y,
    tx: tp.x,
    ty: tp.y,
    sourcePos: edgeSide(source!, sp),
    targetPos: edgeSide(target!, tp),
  }
}
