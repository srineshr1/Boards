import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'
import { useAiStore } from './store/aiStore'

describe('App shell', () => {
  beforeEach(() => {
    useAiStore.setState({ panelOpen: false })
  })

  it('renders the top bar and title', () => {
    render(<App />)
    expect(screen.getByTestId('top-bar')).toBeInTheDocument()
    expect(screen.getByText('Untitled Diagram')).toBeInTheDocument()
  })

  it('renders the canvas area', () => {
    render(<App />)
    expect(screen.getByTestId('canvas')).toBeInTheDocument()
  })

  it('shows an empty-canvas hint instead of filling the board', () => {
    render(<App />)
    expect(screen.getByTestId('empty-hint')).toBeInTheDocument()
    expect(screen.getByText(/Pick a tool, then click or drag to place/i)).toBeInTheDocument()
  })

  it('renders the zoom control with a percentage', () => {
    render(<App />)
    const zoom = screen.getByTestId('zoom-control')
    expect(zoom).toBeInTheDocument()
    expect(screen.getByLabelText('Zoom in')).toBeInTheDocument()
    expect(screen.getByLabelText('Zoom out')).toBeInTheDocument()
    expect(zoom.textContent).toMatch(/%/)
  })

  it('renders the floating toolbar', () => {
    render(<App />)
    expect(screen.getByTestId('toolbar')).toBeInTheDocument()
  })

  it('has no AI toggle button in the top bar', () => {
    render(<App />)
    expect(screen.queryByTestId('ai-toggle')).toBeNull()
  })

  it('keeps the AI pill visible while the window is open and toggles it', async () => {
    const { default: userEvent } = await import('@testing-library/user-event')
    const user = userEvent.setup()
    render(<App />)

    expect(screen.queryByTestId('ai-panel')).toBeNull()
    const pill = screen.getByTestId('ai-reopen-pill')
    expect(pill).toBeInTheDocument()

    // Opens the window; the pill stays visible (no longer disappears).
    await user.click(pill)
    expect(screen.getByTestId('ai-panel')).toBeInTheDocument()
    expect(screen.getByTestId('ai-reopen-pill')).toBeInTheDocument()
    expect(screen.getByTestId('ai-reopen-pill')).toHaveAttribute('aria-pressed', 'true')

    // Clicking again toggles the window closed; the pill remains.
    await user.click(screen.getByTestId('ai-reopen-pill'))
    expect(screen.queryByTestId('ai-panel')).toBeNull()
    expect(screen.getByTestId('ai-reopen-pill')).toBeInTheDocument()
  })
})
