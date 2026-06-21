import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Toolbar } from './Toolbar'
import { useToolStore } from '../store/toolStore'

describe('Toolbar', () => {
  beforeEach(() => {
    useToolStore.setState({ activeTool: 'select' })
  })

  it('renders the toolbar with core tools', () => {
    render(<Toolbar />)
    expect(screen.getByTestId('toolbar')).toBeInTheDocument()
    expect(screen.getByLabelText('Select')).toBeInTheDocument()
    expect(screen.getByLabelText('Shape')).toBeInTheDocument()
    expect(screen.getByLabelText('Connector')).toBeInTheDocument()
    expect(screen.getByLabelText('Class')).toBeInTheDocument()
  })

  it('updates active tool state on click and reflects pressed state', async () => {
    const user = userEvent.setup()
    render(<Toolbar />)

    expect(useToolStore.getState().activeTool).toBe('select')

    await user.click(screen.getByLabelText('Sticky note'))
    expect(useToolStore.getState().activeTool).toBe('sticky')
    expect(screen.getByLabelText('Sticky note')).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await user.click(screen.getByLabelText('Use case'))
    expect(useToolStore.getState().activeTool).toBe('usecase')
  })
})
