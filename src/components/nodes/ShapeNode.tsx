import { memo } from 'react'
import { NodeResizer, type NodeProps } from '@xyflow/react'
import { useDiagramStore } from '../../store/diagramStore'
import type { ShapeNodeData } from '../../types'
import { NodeHandles } from './NodeHandles'
import { InlineEdit } from './InlineEdit'

function ShapeNodeComponent({ id, data, selected }: NodeProps) {
  const d = data as ShapeNodeData
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)
  const color = d.color || '#a855f7'

  const isDiamond = d.shape === 'diamond'
  const isEllipse = d.shape === 'ellipse'

  const radius = isEllipse ? '9999px' : '12px'

  return (
    <div className="group relative h-full w-full">
      <NodeResizer
        isVisible={selected}
        minWidth={80}
        minHeight={56}
        lineClassName="!border-accent-violet"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !border-accent-violet !bg-canvas"
      />
      <div
        className="flex h-full w-full items-center justify-center p-3"
        style={{
          border: `2px solid ${color}`,
          borderRadius: radius,
          background: `${color}14`,
          boxShadow: selected ? `0 0 16px ${color}66` : `0 0 0 ${color}00`,
          transform: isDiamond ? 'rotate(45deg)' : undefined,
        }}
      >
        <div
          className="text-sm font-medium text-ink"
          style={{ transform: isDiamond ? 'rotate(-45deg)' : undefined, width: '100%' }}
        >
          <InlineEdit
            value={d.label}
            onChange={(label) => updateNodeData(id, { label })}
            placeholder="Label"
          />
        </div>
      </div>
      <NodeHandles />
    </div>
  )
}

export const ShapeNode = memo(ShapeNodeComponent)
