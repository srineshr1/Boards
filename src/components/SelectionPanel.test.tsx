import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SelectionPanel } from './SelectionPanel'
import { useDiagramStore } from '../store/diagramStore'
import { createNode } from '../nodeFactory'

describe('SelectionPanel text style', () => {
  beforeEach(() => {
    useDiagramStore.getState().clear()
  })

  it('shows align controls for a selected shape and updates textAlign', async () => {
    const user = userEvent.setup()
    const node = createNode('shape', { x: 0, y: 0 })!
    useDiagramStore.getState().addNode({ ...node, selected: true })

    render(<SelectionPanel />)

    expect(screen.getByTestId('selection-panel')).toBeInTheDocument()
    expect(screen.getByText('Rectangle')).toBeInTheDocument()
    expect(screen.getByLabelText('Text alignment')).toBeInTheDocument()
    expect(screen.getByLabelText('Vertical alignment')).toBeInTheDocument()
    expect(screen.getByTestId('font-size-value')).toHaveTextContent('16')

    await user.click(screen.getByLabelText('Align left'))
    const data = useDiagramStore.getState().nodes[0].data as { textAlign: string }
    expect(data.textAlign).toBe('left')

    await user.click(screen.getByLabelText('Align top'))
    const data2 = useDiagramStore.getState().nodes[0].data as { verticalAlign: string }
    expect(data2.verticalAlign).toBe('top')

    await user.click(screen.getByLabelText('Increase font size'))
    const data3 = useDiagramStore.getState().nodes[0].data as { fontSize: number }
    expect(data3.fontSize).toBe(18)
  })
})
