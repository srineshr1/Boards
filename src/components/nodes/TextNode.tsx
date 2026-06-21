import { memo } from 'react'
import { type NodeProps } from '@xyflow/react'
import { useDiagramStore } from '../../store/diagramStore'
import type { TextNodeData } from '../../types'
import { NodeHandles } from './NodeHandles'
import { InlineEdit } from './InlineEdit'

function TextNodeComponent({ id, data, selected }: NodeProps) {
  const d = data as TextNodeData
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)

  return (
    <div
      className={[
        'group relative min-w-[80px] rounded-md px-2 py-1',
        selected ? 'ring-1 ring-accent-violet/60' : '',
      ].join(' ')}
    >
      <div className="text-base font-medium text-ink">
        <InlineEdit
          value={d.text}
          onChange={(text) => updateNodeData(id, { text })}
          placeholder="Text"
          multiline
          editOnClick
        />
      </div>
      <NodeHandles />
    </div>
  )
}

export const TextNode = memo(TextNodeComponent)
