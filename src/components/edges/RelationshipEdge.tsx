import { memo } from 'react'
import {
  EdgeLabelRenderer,
  getBezierPath,
  useInternalNode,
  useReactFlow,
  type EdgeProps,
} from '@xyflow/react'
import type { EdgeData } from '../../types'
import { useDiagramStore } from '../../store/diagramStore'
import { EX } from '../../lib/roughTheme'
import { RELATIONSHIP_STYLES, type MarkerShape } from './relationshipStyles'
import { getFloatingEndpoints } from './floating'
import { InlineEdit } from '../nodes/InlineEdit'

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
  const { setEdges } = useReactFlow()
  const sourceNode = useInternalNode(source)
  const targetNode = useInternalNode(target)

  const style = RELATIONSHIP_STYLES[d.relationship ?? 'association']
  const color = d.color || style.defaultColor || EX.stroke

  // Floating endpoints: attach to the nearest side of each node rather than a
  // fixed handle, so edges never all converge on the node tops.
  const fp = getFloatingEndpoints(sourceNode, targetNode)
  const sx = fp?.sx ?? sourceX
  const sy = fp?.sy ?? sourceY
  const tx = fp?.tx ?? targetX
  const ty = fp?.ty ?? targetY

  // Curved (bezier) path — smoother and neater than straight lines.
  const [path, labelX, labelY] = getBezierPath({
    sourceX: sx,
    sourceY: sy,
    sourcePosition: fp?.sourcePos ?? sourcePosition,
    targetX: tx,
    targetY: ty,
    targetPosition: fp?.targetPos ?? targetPosition,
    curvature: 0.35,
  })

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
        <div
          className="nodrag nopan absolute flex flex-col items-center"
          style={{
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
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
