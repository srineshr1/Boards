import { memo } from 'react'
import { type NodeProps } from '@xyflow/react'
import { useDiagramStore } from '../../store/diagramStore'
import type { ActorNodeData } from '../../types'
import { EX } from '../../lib/roughTheme'
import { NodeHandles } from './NodeHandles'
import { InlineEdit } from './InlineEdit'

function ActorNodeComponent({ id, data, selected }: NodeProps) {
  const d = data as ActorNodeData
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)
  const stroke = selected ? EX.brand : EX.stroke

  return (
    <div className="group relative flex h-full w-full flex-col items-center justify-between">
      <svg
        width="46"
        height="70"
        viewBox="0 0 46 70"
        fill="none"
        stroke={stroke}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <circle cx="23" cy="11" r="8" />
        <path d="M23 19 V44 M8 28 H38 M23 44 L10 64 M23 44 L36 64" />
      </svg>
      <div className="mt-1 max-w-[120px] text-center font-hand text-[14px] text-ink">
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
