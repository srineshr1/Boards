import { memo } from 'react'
import { NodeResizer, type NodeProps } from '@xyflow/react'
import { useDiagramStore } from '../../store/diagramStore'
import type { BoundaryNodeData } from '../../types'
import { EX } from '../../lib/roughTheme'
import { resolveTextStyle } from '../../lib/textStyle'
import { SketchShape } from '../sketch/SketchShape'
import { InlineEdit } from './InlineEdit'
import { useNodeSize } from './useNodeSize'

function BoundaryNodeComponent({ id, data, selected }: NodeProps) {
  const d = data as BoundaryNodeData
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)
  const { width, height } = useNodeSize(id, 360, 280)
  const stroke = selected ? EX.brand : EX.inkDim
  const style = resolveTextStyle(d)

  return (
    <div className="relative h-full w-full">
      <NodeResizer
        isVisible={selected}
        minWidth={120}
        minHeight={100}
        lineClassName="!border-brand"
        handleClassName="!h-2 !w-2 !rounded-sm !border-brand !bg-canvas"
      />
      <div className="pointer-events-none absolute inset-0">
        <SketchShape
          kind="rectangle"
          width={width}
          height={height}
          stroke={stroke}
          strokeWidth={1.5}
        />
      </div>
      <div
        className="relative z-[1] px-3 py-2 font-hand text-ink-dim"
        style={{ fontSize: style.fontSize }}
      >
        <InlineEdit
          value={d.label}
          onChange={(label) => updateNodeData(id, { label })}
          placeholder="System"
          textAlign={style.textAlign}
        />
      </div>
    </div>
  )
}

export const BoundaryNode = memo(BoundaryNodeComponent)
