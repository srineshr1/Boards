import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cx } from './cx'
import { Tooltip, type TooltipSide } from './Tooltip'

export type IconButtonVariant = 'ghost' | 'secondary' | 'primary' | 'danger'
export type IconButtonSize = 'sm' | 'md' | 'lg'

const sizeCls: Record<IconButtonSize, string> = {
  sm: 'h-7 w-7',
  md: 'h-8 w-8',
  lg: 'h-10 w-10',
}

const variantCls: Record<IconButtonVariant, string> = {
  ghost: 'text-ink-dim hover:bg-white/5 hover:text-ink',
  secondary:
    'bg-surface/95 text-ink-dim ring-1 ring-white/10 hover:bg-surface-raised hover:text-ink',
  primary: 'bg-brand text-white hover:bg-brand-hover',
  danger: 'text-ink-dim hover:bg-accent-pink/10 hover:text-accent-pink',
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name (required) — also used as the default tooltip text. */
  label: string
  variant?: IconButtonVariant
  size?: IconButtonSize
  /** Toggle state. When provided, sets aria-pressed and the active style. */
  active?: boolean
  /** true → tooltip uses `label`; ReactNode → custom content; false → none. */
  tooltip?: boolean | ReactNode
  shortcut?: string
  tooltipSide?: TooltipSide
  children: ReactNode
}

/** Square, icon-only control. Icon is passed as children. */
export function IconButton({
  label,
  variant = 'ghost',
  size = 'md',
  active,
  tooltip = true,
  shortcut,
  tooltipSide = 'top',
  className,
  children,
  type = 'button',
  ...rest
}: IconButtonProps) {
  const button = (
    <button
      type={type}
      aria-label={label}
      aria-pressed={active}
      className={cx(
        'focus-ring inline-flex items-center justify-center rounded-lg transition-colors duration-150 ease-out-soft disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent',
        sizeCls[size],
        active
          ? 'bg-brand text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
          : variantCls[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )

  if (!tooltip) return button
  const content = tooltip === true ? label : tooltip
  return (
    <Tooltip label={content} shortcut={shortcut} side={tooltipSide}>
      {button}
    </Tooltip>
  )
}
