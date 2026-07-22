import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { AiPanel } from './AiPanel'
import { useAiStore } from '../store/aiStore'

/**
 * jsdom's PointerEvent constructor does not reliably forward clientX/clientY
 * through Testing Library's fireEvent init dict, so we build native events
 * directly and define the coordinate getters ourselves. Dispatch is wrapped
 * in act() because these are raw DOM dispatches (not fireEvent), so React
 * won't automatically batch/flush the resulting state update before we read
 * the DOM.
 */
function pointerEvent(
  type: 'pointerdown' | 'pointermove' | 'pointerup',
  clientX: number,
  clientY: number,
): PointerEvent {
  const event = new Event(type, { bubbles: true, cancelable: true }) as PointerEvent
  Object.defineProperty(event, 'clientX', { value: clientX, configurable: true })
  Object.defineProperty(event, 'clientY', { value: clientY, configurable: true })
  return event
}

function drag(
  target: Element,
  from: { x: number; y: number },
  to: { x: number; y: number },
) {
  act(() => {
    target.dispatchEvent(pointerEvent('pointerdown', from.x, from.y))
  })
  act(() => {
    window.dispatchEvent(pointerEvent('pointermove', to.x, to.y))
  })
  act(() => {
    window.dispatchEvent(pointerEvent('pointerup', to.x, to.y))
  })
}

describe('AiPanel window behavior', () => {
  beforeEach(() => {
    useAiStore.setState({
      windowRect: { x: -1, y: -1, width: 380, height: 520 },
    })
    window.innerWidth = 1200
    window.innerHeight = 800
  })

  it('moves when dragged by the title bar', () => {
    render(<AiPanel open onClose={() => {}} />)
    const panel = screen.getByTestId('ai-panel')
    const titlebar = screen.getByTestId('ai-panel-titlebar')

    const before = panel.style.left
    drag(titlebar, { x: 100, y: 100 }, { x: 180, y: 140 })

    expect(panel.style.left).not.toBe(before)
    expect(panel.style.left).not.toBe('NaNpx')
  })

  it('resizes when dragged from the se resize handle', () => {
    render(<AiPanel open onClose={() => {}} />)
    const panel = screen.getByTestId('ai-panel')
    const handle = screen.getByTestId('ai-resize-se')

    const beforeWidth = panel.style.width
    drag(handle, { x: 400, y: 400 }, { x: 500, y: 500 })

    expect(panel.style.width).not.toBe(beforeWidth)
    expect(panel.style.width).not.toBe('NaNpx')
  })

  it('does not shrink below the minimum size', () => {
    render(<AiPanel open onClose={() => {}} />)
    const panel = screen.getByTestId('ai-panel')
    const handle = screen.getByTestId('ai-resize-se')

    drag(handle, { x: 400, y: 400 }, { x: -2000, y: -2000 })

    expect(parseFloat(panel.style.width)).toBeGreaterThanOrEqual(300)
    expect(parseFloat(panel.style.height)).toBeGreaterThanOrEqual(320)
  })

  it('keeps the window within the viewport bounds when dragged far past the edge', () => {
    render(<AiPanel open onClose={() => {}} />)
    const panel = screen.getByTestId('ai-panel')
    const titlebar = screen.getByTestId('ai-panel-titlebar')

    drag(titlebar, { x: 100, y: 100 }, { x: 100000, y: 100000 })

    const left = parseFloat(panel.style.left)
    const top = parseFloat(panel.style.top)
    const width = parseFloat(panel.style.width)
    const height = parseFloat(panel.style.height)

    expect(left + width).toBeLessThanOrEqual(window.innerWidth)
    expect(top + height).toBeLessThanOrEqual(window.innerHeight)
  })

  it('persists the window rect to the store after a drag ends', () => {
    render(<AiPanel open onClose={() => {}} />)
    const titlebar = screen.getByTestId('ai-panel-titlebar')

    drag(titlebar, { x: 100, y: 100 }, { x: 150, y: 120 })

    const stored = useAiStore.getState().windowRect
    expect(stored.x).toBeGreaterThanOrEqual(0)
    expect(stored.y).toBeGreaterThanOrEqual(0)
    expect(Number.isNaN(stored.x)).toBe(false)
    expect(Number.isNaN(stored.y)).toBe(false)
  })
})
