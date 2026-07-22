import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AiPanel } from './AiPanel'
import { AiReopenPill } from './AiReopenPill'
import { DiagramManagerPanel } from './DiagramManagerPanel'

describe('AiPanel', () => {
  it('renders when open with labeled header actions and input', () => {
    render(<AiPanel open onClose={() => {}} />)
    expect(screen.getByTestId('ai-panel')).toBeInTheDocument()
    expect(screen.getByTestId('ai-input')).toBeInTheDocument()
    expect(screen.getByTestId('ai-send')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Clear chat' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close AI panel' })).toBeInTheDocument()
  })

  it('renders nothing when closed', () => {
    render(<AiPanel open={false} onClose={() => {}} />)
    expect(screen.queryByTestId('ai-panel')).toBeNull()
  })

  it('exposes a draggable title bar and resize handles', () => {
    render(<AiPanel open onClose={() => {}} />)
    expect(screen.getByTestId('ai-panel-titlebar')).toBeInTheDocument()
    expect(screen.getByTestId('ai-resize-e')).toBeInTheDocument()
    expect(screen.getByTestId('ai-resize-s')).toBeInTheDocument()
    expect(screen.getByTestId('ai-resize-se')).toBeInTheDocument()
  })
})

describe('AiReopenPill', () => {
  it('renders an icon-only button with no visible text label', () => {
    render(<AiReopenPill onClick={() => {}} />)
    const pill = screen.getByTestId('ai-reopen-pill')
    expect(pill).toBeInTheDocument()
    expect(pill.textContent).toBe('')
    expect(pill).toHaveAttribute('aria-label', 'Open AI Diagram')
  })
})

describe('DiagramManagerPanel', () => {
  it('renders when open with a labeled close button', () => {
    render(<DiagramManagerPanel open onClose={() => {}} />)
    expect(screen.getByTestId('diagram-panel')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close panel' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /New diagram/i })).toBeInTheDocument()
  })

  it('renders nothing when closed', () => {
    render(<DiagramManagerPanel open={false} onClose={() => {}} />)
    expect(screen.queryByTestId('diagram-panel')).toBeNull()
  })
})
