import { memo, useCallback, useRef } from 'react'
import {
  EdgeLabelRenderer,
  getBezierPath,
  useInternalNode,
  useReactFlow,
  type EdgeProps,
  type InternalNode,
  type Node,
} from '@xyflow/react'
import type { EdgeData } from '../../types'
import { useDiagramStore } from '../../store/diagramStore'
import { EX } from '../../lib/roughTheme'
import { RELATIONSHIP_STYLES, type MarkerShape } from './relationshipStyles'
import { getFloatingEndpoints, nodeCenter, type NodeShape, type Pt } from './floating'
import { InlineEdit } from '../nodes/InlineEdit'

/** Ellipse-shaped nodes get outline-hugging endpoints; everything else is a box. */
function shapeOf(node?: InternalNode<Node>): NodeShape {
  if (!node) return 'rect'
  if (node.type === 'usecase') return 'ellipse'
  if (node.type === 'shape' && (node.data as { shape?: string })?.shape === 'ellipse') {
    return 'ellipse'
  }
  return 'rect'
}

function Marker({
  id,
  shape,
  color,
}: {
  id: string
  shape: MarkerShape
  color: string
}) {
  const common = {
    id,
    markerUnits: 'strokeWidth' as const,
    orient: 'auto-start-reverse' as const,
  }
  switch (shape) {
    case 'arrow':
      return (
        <marker {...common} markerWidth={12} markerHeight={12} refX={9} refY={5}>
          <path d="M1,1 L9,5 L1,9" fill="none" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
        </marker>
      )
    case 'triangle':
      return (
        <marker {...common} markerWidth={16} markerHeight={16} refX={12} refY={6}>
          <path d="M1,1 L12,6 L1,11 Z" fill={EX.canvas} stroke={color} strokeWidth={1.4} />
        </marker>
      )
    case 'diamond-hollow':
      return (
        <marker {...common} markerWidth={20} markerHeight={14} refX={1} refY={6}>
          <path d="M1,6 L7,1 L13,6 L7,11 Z" fill={EX.canvas} stroke={color} strokeWidth={1.4} />
        </marker>
      )
    case 'diamond-filled':
      return (
        <marker {...common} markerWidth={20} markerHeight={14} refX={1} refY={6}>
          <path d="M1,6 L7,1 L13,6 L7,11 Z" fill={color} stroke={color} strokeWidth={1.4} />
        </marker>
      )
  }
}

function RelationshipEdgeComponent({
  id,
  source,
  target,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps) {
  const d = (data ?? {}) as EdgeData
  const updateEdgeData = useDiagramStore((s) => s.updateEdgeData)
  const setEdgeMidpoint = useDiagramStore((s) => s.setEdgeMidpoint)
  const commit = useDiagramStore((s) => s.commit)
  const { setEdges, screenToFlowPosition } = useReactFlow()
  const sourceNode = useInternalNode(source)
  const targetNode = useInternalNode(target)
  const draggingRef = useRef(false)

  const style = RELATIONSHIP_STYLES[d.relationship ?? 'association']
  const color = d.color || style.defaultColor || EX.stroke

  // Anchor the user-controlled bend to the midpoint of the two node centers so
  // the bend travels with the nodes when they move.
  const centerMid: Pt | null =
    sourceNode && targetNode
      ? (() => {
          const sc = nodeCenter(sourceNode)
          const tc = nodeCenter(targetNode)
          return { x: (sc.x + tc.x) / 2, y: (sc.y + tc.y) / 2 }
        })()
      : null
  const offset = d.midpointOffset
  const via: Pt | null =
    offset && centerMid ? { x: centerMid.x + offset.x, y: centerMid.y + offset.y } : null

  // Floating endpoints: attach to each node's outline (shape-aware, so arrows
  // hug circles/ellipses) facing the other node — or the bend point when set.
  const fp = getFloatingEndpoints(sourceNode, targetNode, {
    sourceShape: shapeOf(sourceNode),
    targetShape: shapeOf(targetNode),
    via,
  })
  const sx = fp?.sx ?? sourceX
  const sy = fp?.sy ?? sourceY
  const tx = fp?.tx ?? targetX
  const ty = fp?.ty ?? targetY

  // Path + label position. With a bend, draw a quadratic Bézier whose midpoint
  // (t=0.5) passes exactly through the waypoint; otherwise a smooth auto curve.
  let path: string
  let labelX: number
  let labelY: number
  if (via) {
    const ctrlX = 2 * via.x - (sx + tx) / 2
    const ctrlY = 2 * via.y - (sy + ty) / 2
    path = `M ${sx},${sy} Q ${ctrlX},${ctrlY} ${tx},${ty}`
    labelX = via.x
    labelY = via.y
  } else {
    const [p, lx, ly] = getBezierPath({
      sourceX: sx,
      sourceY: sy,
      sourcePosition: fp?.sourcePos ?? sourcePosition,
      targetX: tx,
      targetY: ty,
      targetPosition: fp?.targetPos ?? targetPosition,
      curvature: 0.35,
    })
    path = p
    labelX = lx
    labelY = ly
  }

  // The bend handle sits on the current middle of the edge and, when dragged,
  // reshapes the path live (one undo step per drag).
  const onHandlePointerDown = useCallback(
    (event: React.PointerEvent) => {
      if (event.button !== 0 || !centerMid) return
      event.stopPropagation()
      event.preventDefault()
      draggingRef.current = true
      commit()
      // Keep receiving moves even if the pointer leaves the tiny handle.
      ;(event.target as Element).setPointerCapture?.(event.pointerId)

      const move = (e: PointerEvent) => {
        if (!draggingRef.current) return
        const p = screenToFlowPosition({ x: e.clientX, y: e.clientY })
        setEdgeMidpoint(id, { x: p.x - centerMid.x, y: p.y - centerMid.y })
      }
      const up = () => {
        draggingRef.current = false
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', up)
      }
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', up)
    },
    [centerMid, commit, id, screenToFlowPosition, setEdgeMidpoint],
  )

  // Double-click the handle to clear the bend and return to an auto curve.
  const onHandleDoubleClick = useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation()
      if (d.midpointOffset) {
        commit()
        setEdgeMidpoint(id, null)
      }
    },
    [commit, d.midpointOffset, id, setEdgeMidpoint],
  )

  const startId = `ms-${id}`
  const endId = `me-${id}`

  return (
    <>
      <defs>
        {style.markerStart && (
          <Marker id={startId} shape={style.markerStart} color={color} />
        )}
        {style.markerEnd && <Marker id={endId} shape={style.markerEnd} color={color} />}
      </defs>
      <path d={path} fill="none" stroke="transparent" strokeWidth={14} />
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={selected ? 2 : 1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={style.dashed ? '7 6' : undefined}
        markerStart={style.markerStart ? `url(#${startId})` : undefined}
        markerEnd={style.markerEnd ? `url(#${endId})` : undefined}
      />
      <EdgeLabelRenderer>
        {d.sourceMultiplicity && (
          <div
            className="nodrag nopan absolute font-hand text-[11px] text-ink-dim"
            style={{
              transform: `translate(-50%, -50%) translate(${sx}px, ${sy - 12}px)`,
              pointerEvents: 'none',
            }}
          >
            {d.sourceMultiplicity}
          </div>
        )}
        {d.targetMultiplicity && (
          <div
            className="nodrag nopan absolute font-hand text-[11px] text-ink-dim"
            style={{
              transform: `translate(-50%, -50%) translate(${tx}px, ${ty - 12}px)`,
              pointerEvents: 'none',
            }}
          >
            {d.targetMultiplicity}
          </div>
        )}

        {/* Draggable midpoint handle — reshape the arrow's path. */}
        {selected && (
          <div
            data-testid={`edge-midpoint-${id}`}
            title="Drag to bend • double-click to reset"
            className="nodrag nopan absolute"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: 'all',
              cursor: 'grab',
              width: 12,
              height: 12,
              borderRadius: '9999px',
              background: EX.canvas,
              border: `2px solid ${color}`,
              boxShadow: '0 0 0 3px rgba(0,0,0,0.25)',
            }}
            onPointerDown={onHandlePointerDown}
            onDoubleClick={onHandleDoubleClick}
          />
        )}

        <div
          className="nodrag nopan absolute flex flex-col items-center"
          style={{
            transform: `translate(-50%, -50%) translate(${labelX}px, ${
              labelY + (selected ? 16 : 0)
            }px)`,
            pointerEvents: 'all',
          }}
          onDoubleClick={() => {
            setEdges((eds) => eds.map((e) => ({ ...e, selected: e.id === id })))
          }}
        >
          {style.stereotype && (
            <span className="font-hand text-[11px] italic text-ink-dim">{style.stereotype}</span>
          )}
          <div
            className="rounded bg-canvas/90 px-1 font-hand text-[13px] text-ink"
            style={{ minWidth: d.label ? undefined : 0 }}
          >
            <InlineEdit
              value={d.label ?? ''}
              onChange={(label) => updateEdgeData(id, { label })}
              placeholder={selected ? 'label' : ''}
            />
          </div>
        </div>
      </EdgeLabelRenderer>
    </>
  )
}

export const RelationshipEdge = memo(RelationshipEdgeComponent)
