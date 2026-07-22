import type { ReactNode } from 'react'

/** Consistent header row for side drawers: leading icon + title + actions. */
export function DrawerHeader({
  icon,
  title,
  actions,
}: {
  icon?: ReactNode
  title: string
  actions?: ReactNode
}) {
  return (
    <div className="flex items-center justify-between border-b border-white/10 px-3 py-2.5">
      <div className="flex min-w-0 items-center gap-2">
        {icon}
        <h2 className="truncate text-sm font-semibold text-ink">{title}</h2>
      </div>
      {actions ? <div className="flex items-center gap-0.5">{actions}</div> : null}
    </div>
  )
}
