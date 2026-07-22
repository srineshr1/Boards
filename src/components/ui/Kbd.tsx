import type { ReactNode } from 'react'
import { cx } from './cx'

/** A small keyboard-key chip used in tooltips and hints. */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cx(
        'inline-flex min-w-[1.125rem] items-center justify-center rounded border border-white/15 bg-white/10 px-1 py-0.5 text-[10px] font-semibold leading-none text-ink-dim',
        className,
      )}
    >
      {children}
    </kbd>
  )
}
