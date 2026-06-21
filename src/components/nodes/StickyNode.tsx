import { memo } from 'react'
import { NodeResizer, type NodeProps } from '@xyflow/react'
import { useDiagramStore } from '../../store/diagramStore'
import type { StickyNodeData } from '../../types'
import { NodeHandles } from './NodeHandles'
import { InlineEdit } from './InlineEdit'

function StickyNodeComponent({ id, data, selected }: NodeProps) {
  const d = data as StickyNodeData
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)
  const color = d.color || '#eab308'

  return (
    <div className="group relative h-full w-full">
      <NodeResizer
        isVisible={selected}
        minWidth={120}
        minHeight={120}
        lineClassName="!border-accent-violet"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !border-accent-violet !bg-canvas"
      />
      <div
        className="flex h-full w-full flex-col p-3 text-sm"
        style={{
          background: `linear-gradient(160deg, ${color}, ${color}cc)`,
          borderRadius: '4px 4px 14px 4px',
          color: '#1a1a1a',
          boxShadow: selected
            ? `0 8px 24px rgba(0,0,0,0.5), 0 0 14px ${color}66`
            : '0 8px 24px rgba(0,0,0,0.45)',
        }}
      >
        <InlineEdit
          value={d.text}
          onChange={(text) => updateNodeData(id, { text })}
          placeholder="Sticky note"
          multiline
          className="!text-left font-medium"
        />
      </div>
      <NodeHandles />
    </div>
  )
}

export const StickyNode = memo(StickyNodeComponent)
