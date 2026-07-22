import { forwardRef, type HTMLAttributes } from 'react'
import { cx } from './cx'

export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  /** Use the stronger overlay shadow (menus, popovers, drawers). */
  elevated?: boolean
}

/**
 * The shared floating-chrome surface: rounded, hairline border, translucent
 * blurred background, and consistent elevation.
 */
export const Panel = forwardRef<HTMLDivElement, PanelProps>(function Panel(
  { elevated = false, className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx(
        'rounded-xl border border-white/10 bg-surface/95 bg-gradient-to-b from-white/[0.06] to-transparent backdrop-blur-md',
        elevated ? 'shadow-overlay' : 'shadow-chrome',
        className,
      )}
      {...rest}
    />
  )
})
