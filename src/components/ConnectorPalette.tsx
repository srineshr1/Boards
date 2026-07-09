import { useToolStore } from '../store/toolStore'
import type { RelationshipKind } from '../types'
import {
  RELATIONSHIP_LABELS,
  RELATIONSHIP_STYLES,
} from './edges/relationshipStyles'

const ORDER: RelationshipKind[] = [
  'association',
  'dependency',
  'generalization',
  'aggregation',
  'composition',
  'include',
  'extend',
]

/**
 * Floating relationship picker shown just above the toolbar while the
 * connector tool is active. Lets the user choose which UML relationship new
 * connections use.
 */
export function ConnectorPalette() {
  const activeTool = useToolStore((s) => s.activeTool)
  const connectorKind = useToolStore((s) => s.connectorKind)
  const setConnectorKind = useToolStore((s) => s.setConnectorKind)

  if (activeTool !== 'connector') return null

  return (
    <div
      data-testid="connector-palette"
      className="pointer-events-auto absolute left-1/2 top-[4.5rem] z-20 flex -translate-x-1/2 flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-surface/95 p-1.5 shadow-toolbar backdrop-blur-md"
    >
      {ORDER.map((kind) => {
        const active = connectorKind === kind
        const color = RELATIONSHIP_STYLES[kind].defaultColor
        return (
          <button
            key={kind}
            type="button"
            aria-pressed={active}
            onClick={() => setConnectorKind(kind)}
            className={[
              'rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
              active
                ? 'bg-surface-raised text-ink ring-1'
                : 'text-ink-dim hover:bg-surface-raised hover:text-ink',
            ].join(' ')}
            style={active ? { boxShadow: `inset 0 0 0 1px ${color}`, color } : undefined}
          >
            {RELATIONSHIP_LABELS[kind]}
          </button>
        )
      })}
    </div>
  )
}
