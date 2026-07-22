import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { cx } from './cx'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const sizeCls: Record<ButtonSize, string> = {
  sm: 'h-7 gap-1 px-2 text-[12px]',
  md: 'h-8 gap-1.5 px-3 text-[13px]',
  lg: 'h-10 gap-2 px-4 text-sm',
}

const variantCls: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-hover',
  secondary:
    'bg-surface/95 text-ink-dim ring-1 ring-white/10 hover:bg-surface-raised hover:text-ink',
  ghost: 'text-ink-dim hover:bg-white/5 hover:text-ink',
  danger: 'text-accent-pink ring-1 ring-accent-pink/40 hover:bg-accent-pink/10',
}

const activeCls = 'bg-brand/15 text-brand ring-1 ring-brand/40 hover:bg-brand/20'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Toggle state. When provided, sets aria-pressed and a brand-tinted style. */
  active?: boolean
  leadingIcon?: ReactNode
  trailingIcon?: ReactNode
}

/** Labeled button used across chrome and menus. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    active,
    leadingIcon,
    trailingIcon,
    className,
    children,
    type = 'button',
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-pressed={active}
      className={cx(
        'focus-ring inline-flex select-none items-center justify-center rounded-lg font-medium transition-colors duration-150 ease-out-soft disabled:cursor-not-allowed disabled:opacity-40',
        sizeCls[size],
        active ? activeCls : variantCls[variant],
        className,
      )}
      {...rest}
    >
      {leadingIcon}
      {children}
      {trailingIcon}
    </button>
  )
})
