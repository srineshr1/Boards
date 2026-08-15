import { describe, it, expect, beforeEach } from 'vitest'
import { render } from '@testing-library/react'
import { useKeyboardShortcuts } from './useKeyboardShortcuts'
import { useToolStore } from '../store/toolStore'
import { useDiagramStore } from '../store/diagramStore'
import { createNode } from '../nodeFactory'

function Harness() {
  useKeyboardShortcuts()
  return null
}

describe('useKeyboardShortcuts', () => {
  beforeEach(() => {
    useToolStore.setState({ activeTool: 'select', shapeKind: 'rectangle' })
    useDiagramStore.getState().clear()
  })

  it('switches tools from letter keys', () => {
    render(<Harness />)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }))
    expect(useToolStore.getState().activeTool).toBe('shape')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 't' }))
    expect(useToolStore.getState().activeTool).toBe('text')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(useToolStore.getState().activeTool).toBe('select')
  })

  it('cycles shape kind when R is pressed while the shape tool is active', () => {
    render(<Harness />)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }))
    expect(useToolStore.getState().shapeKind).toBe('rectangle')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }))
    expect(useToolStore.getState().shapeKind).toBe('ellipse')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }))
    expect(useToolStore.getState().shapeKind).toBe('diamond')
  })

  it('duplicates the selected node with Ctrl+D', () => {
    render(<Harness />)
    const n = createNode('shape', { x: 0, y: 0 })!
    useDiagramStore.getState().addNode(n)
    expect(useDiagramStore.getState().nodes).toHaveLength(1)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'd', ctrlKey: true }))
    expect(useDiagramStore.getState().nodes).toHaveLength(2)
  })
})
