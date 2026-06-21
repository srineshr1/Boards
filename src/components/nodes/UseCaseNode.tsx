import { memo } from 'react'
import { NodeResizer, type NodeProps } from '@xyflow/react'
import { useDiagramStore } from '../../store/diagramStore'
import type { UseCaseNodeData } from '../../types'
import { NodeHandles } from './NodeHandles'
import { InlineEdit } from './InlineEdit'

function UseCaseNodeComponent({ id, data, selected }: NodeProps) {
  const d = data as UseCaseNodeData
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)
  const color = d.color || '#a855f7'

  return (
    <div className="group relative h-full w-full">
      <NodeResizer
        isVisible={selected}
        minWidth={110}
        minHeight={64}
        lineClassName="!border-accent-violet"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !border-accent-violet !bg-canvas"
      />
      <div
        className="flex h-full w-full items-center justify-center px-4 py-3 text-center"
        style={{
          border: `2px solid ${color}`,
          borderRadius: '9999px',
          background: `${color}1a`,
          boxShadow: selected ? `0 0 16px ${color}66` : undefined,
        }}
      >
        <div className="text-sm font-medium text-ink">
          <InlineEdit
            value={d.label}
            onChange={(label) => updateNodeData(id, { label })}
            placeholder="Use Case"
          />
        </div>
      </div>
      <NodeHandles />
    </div>
  )
}

export const UseCaseNode = memo(UseCaseNodeComponent)
