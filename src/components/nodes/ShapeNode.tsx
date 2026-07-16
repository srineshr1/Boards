import { memo } from 'react'
import { NodeResizer, type NodeProps } from '@xyflow/react'
import { useDiagramStore } from '../../store/diagramStore'
import type { ShapeNodeData } from '../../types'
import { EX } from '../../lib/roughTheme'
import {
  resolveTextStyle,
  textAlignJustify,
  verticalAlignItems,
} from '../../lib/textStyle'
import { SketchShape } from '../sketch/SketchShape'
import { NodeHandles } from './NodeHandles'
import { InlineEdit } from './InlineEdit'
import { useNodeSize } from './useNodeSize'

function ShapeNodeComponent({ id, data, selected }: NodeProps) {
  const d = data as ShapeNodeData
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)
  const color = d.color || EX.stroke
  const { width, height } = useNodeSize(id, 160, 90)
  const style = resolveTextStyle(d)

  const kind =
    d.shape === 'ellipse' ? 'ellipse' : d.shape === 'diamond' ? 'diamond' : 'rectangle'

  return (
    <div className="group relative h-full w-full">
      <NodeResizer
        isVisible={selected}
        minWidth={40}
        minHeight={32}
        lineClassName="!border-brand"
        handleClassName="!h-2 !w-2 !rounded-sm !border-brand !bg-canvas"
      />
      <div className="pointer-events-none absolute inset-0">
        <SketchShape
          kind={kind}
          width={width}
          height={height}
          stroke={color}
          strokeWidth={selected ? 2 : 1.5}
        />
      </div>
      <div
        className={[
          'relative z-[1] flex h-full w-full p-3',
          verticalAlignItems(style.verticalAlign),
          textAlignJustify(style.textAlign),
        ].join(' ')}
      >
        <div
          className="w-full font-hand leading-snug text-ink"
          style={{ fontSize: style.fontSize }}
        >
          <InlineEdit
            value={d.label}
            onChange={(label) => updateNodeData(id, { label })}
            placeholder="Label"
            textAlign={style.textAlign}
          />
        </div>
      </div>
      <NodeHandles />
    </div>
  )
}

export const ShapeNode = memo(ShapeNodeComponent)
