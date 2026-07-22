import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button'
import { IconButton } from './IconButton'
import { Tooltip } from './Tooltip'
import { Kbd } from './Kbd'

const Glyph = () => <svg data-testid="glyph" />

describe('Button', () => {
  it('renders children and fires onClick', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('defaults to type="button" and supports disabled', () => {
    render(<Button disabled>Nope</Button>)
    const btn = screen.getByRole('button', { name: 'Nope' })
    expect(btn).toHaveAttribute('type', 'button')
    expect(btn).toBeDisabled()
  })
})

describe('IconButton', () => {
  it('uses label as the accessible name', () => {
    render(
      <IconButton label="Zoom in" tooltip={false}>
        <Glyph />
      </IconButton>,
    )
    expect(screen.getByRole('button', { name: 'Zoom in' })).toBeInTheDocument()
  })

  it('reflects toggle state via aria-pressed', () => {
    const { rerender } = render(
      <IconButton label="Bold" active={false} tooltip={false}>
        <Glyph />
      </IconButton>,
    )
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    rerender(
      <IconButton label="Bold" active tooltip={false}>
        <Glyph />
      </IconButton>,
    )
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('omits aria-pressed for non-toggle buttons', () => {
    render(
      <IconButton label="Undo" tooltip={false}>
        <Glyph />
      </IconButton>,
    )
    expect(screen.getByRole('button', { name: 'Undo' })).not.toHaveAttribute(
      'aria-pressed',
    )
  })

  it('renders a tooltip with label and shortcut, keeping one accessible name', () => {
    render(
      <IconButton label="Select" shortcut="V">
        <Glyph />
      </IconButton>,
    )
    const tip = screen.getByTestId('tooltip')
    expect(tip).toHaveTextContent('Select')
    expect(tip).toHaveTextContent('V')
    // aria-label provides the name; tooltip is aria-hidden, so exactly one match.
    expect(screen.getByRole('button', { name: 'Select' })).toBeInTheDocument()
  })
})

describe('Tooltip', () => {
  it('renders children bare when label is empty', () => {
    render(
      <Tooltip label="">
        <button>Bare</button>
      </Tooltip>,
    )
    expect(screen.getByRole('button', { name: 'Bare' })).toBeInTheDocument()
    expect(screen.queryByTestId('tooltip')).toBeNull()
  })
})

describe('Kbd', () => {
  it('renders key text', () => {
    render(<Kbd>Ctrl</Kbd>)
    expect(screen.getByText('Ctrl')).toBeInTheDocument()
  })
})
