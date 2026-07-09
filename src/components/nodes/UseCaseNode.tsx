import { memo } from 'react'
import { NodeResizer, type NodeProps } from '@xyflow/react'
import { useDiagramStore } from '../../store/diagramStore'
import type { UseCaseNodeData } from '../../types'
import { EX } from '../../lib/roughTheme'
import { SketchShape } from '../sketch/SketchShape'
import { NodeHandles } from './NodeHandles'
import { InlineEdit } from './InlineEdit'
import { useNodeSize } from './useNodeSize'

function UseCaseNodeComponent({ id, data, selected }: NodeProps) {
  const d = data as UseCaseNodeData
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)
  const color = d.color || EX.stroke
  const { width, height } = useNodeSize(id, 160, 90)

  return (
    <div className="group relative h-full w-full">
      <NodeResizer
        isVisible={selected}
        minWidth={80}
        minHeight={48}
        lineClassName="!border-brand"
        handleClassName="!h-2 !w-2 !rounded-sm !border-brand !bg-canvas"
      />
      <div className="pointer-events-none absolute inset-0">
        <SketchShape
          kind="ellipse"
          width={width}
          height={height}
          stroke={color}
          strokeWidth={selected ? 2 : 1.5}
        />
      </div>
      <div className="relative z-[1] flex h-full w-full items-center justify-center px-4 py-3 text-center">
        <div className="w-full font-hand text-[15px] leading-snug text-ink">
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
