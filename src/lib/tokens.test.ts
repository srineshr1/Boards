import { describe, it, expect } from 'vitest'
import { palette } from './tokens'
import { EX } from './roughTheme'

/**
 * Drift guard: the canvas theme (`EX`) must stay derived from the shared
 * palette. If someone hard-codes a hex in roughTheme.ts (or edits one side of
 * the palette only), these assertions fail.
 */
describe('design tokens', () => {
  it('roughTheme (EX) is derived from the shared palette', () => {
    expect(EX.canvas).toBe(palette.canvas)
    expect(EX.surface).toBe(palette.surface)
    expect(EX.surfaceRaised).toBe(palette.surfaceRaised)
    expect(EX.border).toBe(palette.surfaceBorder)
    expect(EX.ink).toBe(palette.ink)
    expect(EX.inkDim).toBe(palette.inkDim)
    expect(EX.inkFaint).toBe(palette.inkFaint)
    expect(EX.brand).toBe(palette.brand)
    expect(EX.brandHover).toBe(palette.brandHover)
    expect(EX.stroke).toBe(palette.ink)
    expect(EX.selection).toBe(palette.brand)
  })

  it('palette values are valid 6-digit hex colors', () => {
    for (const value of Object.values(palette)) {
      expect(value).toMatch(/^#[0-9a-f]{6}$/)
    }
  })
})
