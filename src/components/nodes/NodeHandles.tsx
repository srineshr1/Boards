import { Handle, Position } from '@xyflow/react'

const handleClass =
  '!h-2 !w-2 !rounded-full !border-2 !border-canvas !bg-brand opacity-0 transition-opacity group-hover:opacity-100'

/**
 * Four connection handles. Hidden until hover — keeps the sketch clean.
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
