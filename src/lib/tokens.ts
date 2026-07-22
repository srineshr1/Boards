/**
 * Single source of truth for the Boards dark palette.
 *
 * These values are mirrored in `tailwind.config.js` (so utilities like
 * `bg-surface` / `text-ink` resolve to the same hex) and consumed by
 * `roughTheme.ts` for canvas rendering. The `tokens.test.ts` drift guard
 * asserts `roughTheme` stays derived from this palette; the Tailwind values
 * are kept identical by hand (see the comment in that config).
 */
export const palette = {
  canvas: '#121212',
  surface: '#232329',
  surfaceRaised: '#2e2e36',
  surfaceBorder: '#3d3d47',
  ink: '#e8e8e8',
  inkDim: '#a0a0a8',
  inkFaint: '#6e6e78',
  brand: '#6965db',
  brandHover: '#5b57d1',
  accentViolet: '#6965db',
  accentBlue: '#3b82f6',
  accentGreen: '#22c55e',
  accentOrange: '#f97316',
  accentPink: '#ec4899',
  accentYellow: '#eab308',
} as const

export type Palette = typeof palette

/** Semantic elevation layers — keep in sync with Tailwind `zIndex` tokens. */
export const layer = {
  chrome: 30,
  overlay: 40,
  drawer: 50,
} as const

/** Motion durations (ms) used by chrome transitions. */
export const motion = {
  fast: 120,
  base: 160,
  slow: 200,
} as const
