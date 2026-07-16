import { memo } from 'react'
import { type NodeProps } from '@xyflow/react'
import { useDiagramStore } from '../../store/diagramStore'
import type { TextNodeData } from '../../types'
import { resolveTextStyle } from '../../lib/textStyle'
import { NodeHandles } from './NodeHandles'
import { InlineEdit } from './InlineEdit'

function TextNodeComponent({ id, data, selected }: NodeProps) {
  const d = data as TextNodeData
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)
  const style = resolveTextStyle(d)

  return (
    <div
      className={[
        'group relative min-w-[80px] rounded px-2 py-1',
        selected ? 'ring-1 ring-brand/70' : '',
      ].join(' ')}
    >
      <div
        className="font-hand leading-snug text-ink"
        style={{ fontSize: style.fontSize }}
      >
        <InlineEdit
          value={d.text}
          onChange={(text) => updateNodeData(id, { text })}
          placeholder="Text"
          multiline
          editOnClick
          textAlign={style.textAlign}
        />
      </div>
      <NodeHandles />
    </div>
  )
}

export const TextNode = memo(TextNodeComponent)
