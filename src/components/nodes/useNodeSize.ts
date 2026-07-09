import { useStore } from '@xyflow/react'

/** Live measured node size from React Flow's internal node map. */
export function useNodeSize(id: string, fallbackW: number, fallbackH: number) {
  return useStore((s) => {
    const n = s.nodeLookup.get(id)
    const w = n?.measured?.width ?? n?.width ?? fallbackW
    const h = n?.measured?.height ?? n?.height ?? fallbackH
    return { width: w, height: h }
  })
}
