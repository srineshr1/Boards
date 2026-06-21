import { memo } from 'react'
import { NodeResizer, type NodeProps } from '@xyflow/react'
import { useDiagramStore } from '../../store/diagramStore'
import type { BoundaryNodeData } from '../../types'
import { InlineEdit } from './InlineEdit'

/**
 * A system boundary: a labelled container that use cases are placed inside.
 * Rendered behind other nodes (low z-index) so inner nodes stay interactive.
 */
function BoundaryNodeComponent({ id, data, selected }: NodeProps) {
  const d = data as BoundaryNodeData
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)

  return (
    <div className="relative h-full w-full">
      <NodeResizer
        isVisible={selected}
        minWidth={200}
        minHeight={160}
        lineClassName="!border-accent-violet"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !border-accent-violet !bg-canvas"
      />
      <div
        className="flex h-full w-full flex-col rounded-2xl"
        style={{
          border: '1.5px solid #3a3a48',
          background: 'rgba(255,255,255,0.02)',
          boxShadow: selected ? '0 0 0 1px #a855f755 inset' : undefined,
        }}
      >
        <div className="border-b border-surface-border/60 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-ink-dim">
          <InlineEdit
            value={d.label}
            onChange={(label) => updateNodeData(id, { label })}
            placeholder="System"
            className="!text-left"
          />
        </div>
      </div>
    </div>
  )
}

export const BoundaryNode = memo(BoundaryNodeComponent)
