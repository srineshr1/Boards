import { useToolStore } from '../store/toolStore'
import type { ShapeKind } from '../types'
import { DiamondShapeIcon, EllipseShapeIcon, RectShapeIcon } from './icons'
import { Panel, cx } from './ui'
import type { ComponentType, SVGProps } from 'react'

const SHAPES: { id: ShapeKind; label: string; Icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { id: 'rectangle', label: 'Rectangle', Icon: RectShapeIcon },
  { id: 'ellipse', label: 'Ellipse', Icon: EllipseShapeIcon },
  { id: 'diamond', label: 'Diamond', Icon: DiamondShapeIcon },
]

/**
 * Floating shape picker shown just above the toolbar while the shape tool is
 * active. Lets the user choose rectangle / ellipse / diamond before placing.
 */
export function ShapePalette() {
  const activeTool = useToolStore((s) => s.activeTool)
  const shapeKind = useToolStore((s) => s.shapeKind)
  const setShapeKind = useToolStore((s) => s.setShapeKind)

  if (activeTool !== 'shape') return null

  return (
    <Panel
      data-testid="shape-palette"
      className="pointer-events-auto absolute left-1/2 top-[4.5rem] z-chrome flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-1 p-1.5 animate-pop-in"
    >
      {SHAPES.map((s) => {
        const active = shapeKind === s.id
        return (
          <button
            key={s.id}
            type="button"
            aria-label={s.label}
            aria-pressed={active}
            title={s.label}
            onClick={() => setShapeKind(s.id)}
            className={cx(
              'focus-ring flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors',
              active
                ? 'bg-surface-raised text-ink'
                : 'text-ink-dim hover:bg-surface-raised hover:text-ink',
            )}
          >
            <s.Icon width={14} height={14} />
            {s.label}
          </button>
        )
      })}
    </Panel>
  )
}
