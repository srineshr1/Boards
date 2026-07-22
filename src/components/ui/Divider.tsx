import { cx } from './cx'

/** A hairline separator, vertical (default) or horizontal. */
export function Divider({
  orientation = 'vertical',
  className,
}: {
  orientation?: 'vertical' | 'horizontal'
  className?: string
}) {
  return (
    <div
      aria-hidden
      className={cx(
        orientation === 'vertical' ? 'mx-0.5 h-4 w-px' : 'my-1 h-px w-full',
        'bg-white/10',
        className,
      )}
    />
  )
}
