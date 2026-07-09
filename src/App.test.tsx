import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'

describe('App shell', () => {
  it('renders the top bar and title', () => {
    render(<App />)
    expect(screen.getByTestId('top-bar')).toBeInTheDocument()
    expect(screen.getByText('Untitled Diagram')).toBeInTheDocument()
  })

  it('renders the canvas area', () => {
    render(<App />)
    expect(screen.getByTestId('canvas')).toBeInTheDocument()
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
})
