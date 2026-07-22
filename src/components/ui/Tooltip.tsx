import type { ReactNode } from 'react'
import { cx } from './cx'
import { Kbd } from './Kbd'

export type TooltipSide = 'top' | 'bottom' | 'left' | 'right'

/**
 * Positioning + a small reveal offset per side. The offset is animated back to
 * zero on hover/focus for a subtle motion (disabled under reduced-motion).
 */
const sidePos: Record<TooltipSide, string> = {
  top: 'bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 group-hover/tt:translate-y-0 group-focus-within/tt:translate-y-0',
  bottom:
    'top-full left-1/2 mt-2 -translate-x-1/2 -translate-y-1 group-hover/tt:translate-y-0 group-focus-within/tt:translate-y-0',
  left: 'right-full top-1/2 mr-2 -translate-y-1/2 translate-x-1 group-hover/tt:translate-x-0 group-focus-within/tt:translate-x-0',
  right:
    'left-full top-1/2 ml-2 -translate-y-1/2 -translate-x-1 group-hover/tt:translate-x-0 group-focus-within/tt:translate-x-0',
}

export interface TooltipProps {
  /** Tooltip content. When empty/nullish, children are rendered bare. */
  label: ReactNode
  /** Optional keyboard shortcut shown as a Kbd chip. */
  shortcut?: string
  side?: TooltipSide
  children: ReactNode
}

/**
 * Lightweight, dependency-free tooltip. Purely visual (aria-hidden) — the
 * wrapped control is expected to carry its own accessible name.
 */
export function Tooltip({ label, shortcut, side = 'top', children }: TooltipProps) {
  if (label == null || label === '') return <>{children}</>
  return (
    <span className="group/tt relative inline-flex">
      {children}
      <span
        data-testid="tooltip"
        aria-hidden
        className={cx(
          'pointer-events-none absolute z-overlay flex items-center gap-1.5 whitespace-nowrap rounded-md bg-surface-raised px-2 py-1 text-[11px] font-medium text-ink shadow-overlay ring-1 ring-white/10',
          'opacity-0 transition duration-150 ease-out-soft group-hover/tt:opacity-100 group-focus-within/tt:opacity-100',
          sidePos[side],
        )}
      >
        {label}
        {shortcut ? <Kbd>{shortcut}</Kbd> : null}
      </span>
    </span>
  )
}
