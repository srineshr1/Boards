import { useEffect } from 'react'
import { useDiagramStore } from '../store/diagramStore'
import { useToolStore } from '../store/toolStore'

function isEditingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || el.isContentEditable
}

/**
 * Global keyboard shortcuts:
 *  - Delete / Backspace: remove selection
 *  - Ctrl/Cmd+Z: undo, Ctrl/Cmd+Shift+Z or Ctrl+Y: redo
 *  - V or Escape: select tool
 */
export function useKeyboardShortcuts() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditingTarget(e.target)) return
      const mod = e.ctrlKey || e.metaKey
      const store = useDiagramStore.getState()

      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) store.redo()
        else store.undo()
        return
      }
      if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        store.redo()
        return
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        store.removeSelected()
        return
      }
      if (e.key === 'Escape' || e.key.toLowerCase() === 'v') {
        useToolStore.getState().setTool('select')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
