import { palette } from './tokens'

/**
 * Excalidraw-style dark palette used across canvas chrome and nodes.
 * Derived from the shared `palette` in `tokens.ts` — do not hard-code hex
 * values here (the `tokens.test.ts` drift guard enforces this).
 */
export const EX = {
  canvas: palette.canvas,
  surface: palette.surface,
  surfaceRaised: palette.surfaceRaised,
  border: palette.surfaceBorder,
  ink: palette.ink,
  inkDim: palette.inkDim,
  inkFaint: palette.inkFaint,
  /** Brand purple used for primary actions (Share). */
  brand: palette.brand,
  brandHover: palette.brandHover,
  stroke: palette.ink,
  selection: palette.brand,
} as const
