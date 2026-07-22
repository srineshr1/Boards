import { memo } from 'react'
import { type NodeProps } from '@xyflow/react'
import { useDiagramStore } from '../../store/diagramStore'
import type { ActorNodeData } from '../../types'
import { EX } from '../../lib/roughTheme'
import { resolveTextStyle } from '../../lib/textStyle'
import { NodeHandles } from './NodeHandles'
import { InlineEdit } from './InlineEdit'

function ActorNodeComponent({ id, data, selected }: NodeProps) {
  const d = data as ActorNodeData
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)
  const stroke = selected ? EX.brand : EX.stroke
  const style = resolveTextStyle(d)

  return (
    <div className="group relative flex h-full w-full flex-col items-center justify-between">
      <svg
        width="46"
        height="70"
        viewBox="0 0 46 70"
        fill="none"
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {/* Canonical UML actor: head, straight spine, arms, inverted-V legs. */}
        <circle cx="23" cy="11" r="7" />
        <path d="M23 18v23" />
        <path d="M10 27h26" />
        <path d="M23 41 12 63" />
        <path d="M23 41 34 63" />
      </svg>
      <div
        className="mt-1 max-w-[140px] font-hand text-ink"
        style={{ fontSize: style.fontSize }}
      >
        <InlineEdit
          value={d.label}
          onChange={(label) => updateNodeData(id, { label })}
          placeholder="Actor"
          textAlign={style.textAlign}
        />
      </div>
      <NodeHandles />
    </div>
  )
}

export const ActorNode = memo(ActorNodeComponent)
