import { memo } from 'react'
import { NodeResizer, type NodeProps } from '@xyflow/react'
import { useDiagramStore } from '../../store/diagramStore'
import type { StickyNodeData } from '../../types'
import {
  resolveTextStyle,
  textAlignJustify,
  verticalAlignItems,
} from '../../lib/textStyle'
import { SketchShape } from '../sketch/SketchShape'
import { NodeHandles } from './NodeHandles'
import { InlineEdit } from './InlineEdit'
import { useNodeSize } from './useNodeSize'

function StickyNodeComponent({ id, data, selected }: NodeProps) {
  const d = data as StickyNodeData
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)
  const color = d.color || '#ffec99'
  const { width, height } = useNodeSize(id, 170, 170)
  const stroke = '#c4a000'
  const style = resolveTextStyle(d)

  return (
    <div className="group relative h-full w-full">
      <NodeResizer
        isVisible={selected}
        minWidth={80}
        minHeight={80}
        lineClassName="!border-brand"
        handleClassName="!h-2 !w-2 !rounded-sm !border-brand !bg-canvas"
      />
      <div className="pointer-events-none absolute inset-0">
        <SketchShape
          kind="rectangle"
          width={width}
          height={height}
          stroke={stroke}
          fill={color}
          strokeWidth={1.5}
        />
      </div>
      <div
        className={[
          'relative z-[1] flex h-full w-full p-3 font-hand leading-snug text-[#1a1a1a]',
          verticalAlignItems(style.verticalAlign),
          textAlignJustify(style.textAlign),
        ].join(' ')}
        style={{ fontSize: style.fontSize }}
      >
        <div className="w-full">
          <InlineEdit
            value={d.text}
            onChange={(text) => updateNodeData(id, { text })}
            placeholder="Sticky note"
            multiline
            textAlign={style.textAlign}
          />
        </div>
      </div>
      <NodeHandles />
    </div>
  )
}

export const StickyNode = memo(StickyNodeComponent)
