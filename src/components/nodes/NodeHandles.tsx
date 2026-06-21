import { Handle, Position } from '@xyflow/react'

const handleClass =
  '!h-2.5 !w-2.5 !rounded-full !border-2 !border-canvas !bg-accent-violet opacity-0 transition-opacity group-hover:opacity-100'

/**
 * Four connection handles (top/right/bottom/left). With connectionMode="loose"
 * each handle can act as both source and target, so any side can connect.
 * Hidden until the node is hovered to keep the canvas clean.
 */
export function NodeHandles() {
  return (
    <>
      <Handle type="source" position={Position.Top} id="t" className={handleClass} />
      <Handle type="source" position={Position.Right} id="r" className={handleClass} />
      <Handle type="source" position={Position.Bottom} id="b" className={handleClass} />
      <Handle type="source" position={Position.Left} id="l" className={handleClass} />
    </>
  )
}
