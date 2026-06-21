import { memo } from 'react'
import { type NodeProps } from '@xyflow/react'
import { useDiagramStore } from '../../store/diagramStore'
import type { ActorNodeData } from '../../types'
import { NodeHandles } from './NodeHandles'
import { InlineEdit } from './InlineEdit'

function ActorNodeComponent({ id, data, selected }: NodeProps) {
  const d = data as ActorNodeData
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)
  const stroke = selected ? '#a855f7' : '#cfcfe0'

  return (
    <div className="group relative flex h-full w-full flex-col items-center justify-between">
      <svg
        width="46"
        height="70"
        viewBox="0 0 46 70"
        fill="none"
        stroke={stroke}
        strokeWidth={2.2}
        strokeLinecap="round"
        style={{ filter: selected ? 'drop-shadow(0 0 6px #a855f7aa)' : undefined }}
      >
        <circle cx="23" cy="11" r="8" />
        <path d="M23 19 V44 M6 28 H40 M23 44 L10 66 M23 44 L36 66" />
      </svg>
      <div className="mt-1 max-w-[120px] text-center text-sm font-medium text-ink">
        <InlineEdit
          value={d.label}
          onChange={(label) => updateNodeData(id, { label })}
          placeholder="Actor"
        />
      </div>
      <NodeHandles />
    </div>
  )
}

export const ActorNode = memo(ActorNodeComponent)
