import { useEffect } from 'react'
import { useDiagramStore } from '../store/diagramStore'
import { useToolStore, type ToolId } from '../store/toolStore'
import type { ShapeKind } from '../types'

function isEditingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || el.isContentEditable
}

const TOOL_KEYS: Record<string, ToolId> = {
  v: 'select',
  h: 'pan',
  r: 'shape',
  t: 'text',
  n: 'sticky',
  c: 'connector',
  a: 'actor',
  u: 'usecase',
  b: 'boundary',
  k: 'classNode',
  f: 'frame',
}

const SHAPE_CYCLE: ShapeKind[] = ['rectangle', 'ellipse', 'diamond']

/**
 * Global keyboard shortcuts:
 *  - Delete / Backspace: remove selection
 *  - Ctrl/Cmd+Z: undo, Ctrl/Cmd+Shift+Z or Ctrl+Y: redo
 *  - Ctrl/Cmd+D: duplicate selected node
 *  - V / Escape: select tool; H pan; R shape; T text; N sticky; C connector
 */
export function useKeyboardShortcuts() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditingTarget(e.target)) return
      const mod = e.ctrlKey || e.metaKey
      const store = useDiagramStore.getState()
      const key = e.key.toLowerCase()

      if (mod && key === 'z') {
        e.preventDefault()
        if (e.shiftKey) store.redo()
        else store.undo()
        return
      }
      if (mod && key === 'y') {
        e.preventDefault()
        store.redo()
        return
      }
      if (mod && key === 'd') {
        e.preventDefault()
        const id =
          store.selectedId ??
          store.nodes.find((n) => (n as { selected?: boolean }).selected)?.id
        if (id) store.duplicateNode(id)
        return
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        store.removeSelected()
        return
      }
      if (e.key === 'Escape') {
        useToolStore.getState().setTool('select')
        return
      }
      if (mod) return

      const tool = TOOL_KEYS[key]
      if (!tool) return
      e.preventDefault()

      const tools = useToolStore.getState()
      if (tool === 'shape' && tools.activeTool === 'shape') {
        const i = SHAPE_CYCLE.indexOf(tools.shapeKind)
        tools.setShapeKind(SHAPE_CYCLE[(i + 1) % SHAPE_CYCLE.length])
        return
      }
      tools.setTool(tool)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
