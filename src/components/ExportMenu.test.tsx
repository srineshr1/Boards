import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ExportMenu } from './ExportMenu'

describe('ExportMenu', () => {
  it('opens on click and exposes export options as menuitems', async () => {
    const user = userEvent.setup()
    render(<ExportMenu />)
    expect(screen.queryByTestId('export-menu')).toBeNull()

    await user.click(screen.getByRole('button', { name: /export/i }))

    const menu = screen.getByTestId('export-menu')
    expect(menu).toHaveAttribute('role', 'menu')
    expect(screen.getByRole('menuitem', { name: /PNG image/i })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: /PDF document/i })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: /Import JSON/i })).toBeInTheDocument()
  })

  it('closes on Escape', async () => {
    const user = userEvent.setup()
    render(<ExportMenu />)
    await user.click(screen.getByRole('button', { name: /export/i }))
    expect(screen.getByTestId('export-menu')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByTestId('export-menu')).toBeNull()
  })
})
