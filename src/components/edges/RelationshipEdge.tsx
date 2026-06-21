import { memo } from 'react'
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  useReactFlow,
  type EdgeProps,
} from '@xyflow/react'
import type { EdgeData } from '../../types'
import { useDiagramStore } from '../../store/diagramStore'
import { RELATIONSHIP_STYLES, type MarkerShape } from './relationshipStyles'
import { InlineEdit } from '../nodes/InlineEdit'

const CANVAS_BG = '#0b0b0f'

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
          <path d="M1,1 L9,5 L1,9" fill="none" stroke={color} strokeWidth={1.5} />
        </marker>
      )
    case 'triangle':
      return (
        <marker {...common} markerWidth={16} markerHeight={16} refX={12} refY={6}>
          <path d="M1,1 L12,6 L1,11 Z" fill={CANVAS_BG} stroke={color} strokeWidth={1.5} />
        </marker>
      )
    case 'diamond-hollow':
      return (
        <marker {...common} markerWidth={20} markerHeight={14} refX={1} refY={6}>
          <path d="M1,6 L7,1 L13,6 L7,11 Z" fill={CANVAS_BG} stroke={color} strokeWidth={1.5} />
        </marker>
      )
    case 'diamond-filled':
      return (
        <marker {...common} markerWidth={20} markerHeight={14} refX={1} refY={6}>
          <path d="M1,6 L7,1 L13,6 L7,11 Z" fill={color} stroke={color} strokeWidth={1.5} />
        </marker>
      )
  }
}

function RelationshipEdgeComponent({
  id,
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

  const style = RELATIONSHIP_STYLES[d.relationship ?? 'association']
  const color = d.color || style.defaultColor

  const [path, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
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
      <BaseEdge
        id={id}
        path={path}
        markerStart={style.markerStart ? `url(#${startId})` : undefined}
        markerEnd={style.markerEnd ? `url(#${endId})` : undefined}
        style={{
          stroke: color,
          strokeWidth: selected ? 2.5 : 1.8,
          strokeDasharray: style.dashed ? '6 5' : undefined,
        }}
      />
      <EdgeLabelRenderer>
        {d.sourceMultiplicity && (
          <div
            className="nodrag nopan absolute text-[10px] text-ink-dim"
            style={{
              transform: `translate(-50%, -50%) translate(${sourceX}px, ${sourceY - 10}px)`,
              pointerEvents: 'none',
            }}
          >
            {d.sourceMultiplicity}
          </div>
        )}
        {d.targetMultiplicity && (
          <div
            className="nodrag nopan absolute text-[10px] text-ink-dim"
            style={{
              transform: `translate(-50%, -50%) translate(${targetX}px, ${targetY - 10}px)`,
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
            // selecting helps the user see the edit affordance
            setEdges((eds) =>
              eds.map((e) => ({ ...e, selected: e.id === id })),
            )
          }}
        >
          {style.stereotype && (
            <span className="text-[10px] italic text-ink-dim">{style.stereotype}</span>
          )}
          <div
            className="rounded bg-canvas/80 px-1 text-xs text-ink"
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
