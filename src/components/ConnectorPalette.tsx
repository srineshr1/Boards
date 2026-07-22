import { useToolStore } from '../store/toolStore'
import type { RelationshipKind } from '../types'
import {
  RELATIONSHIP_LABELS,
  RELATIONSHIP_STYLES,
} from './edges/relationshipStyles'
import { Panel, cx } from './ui'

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
    <Panel
      data-testid="connector-palette"
      className="pointer-events-auto absolute left-1/2 top-[4.5rem] z-chrome flex -translate-x-1/2 flex-wrap items-center gap-1 p-1.5 animate-pop-in"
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
            className={cx(
              'focus-ring rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
              active
                ? 'bg-surface-raised text-ink'
                : 'text-ink-dim hover:bg-surface-raised hover:text-ink',
            )}
            style={active ? { boxShadow: `inset 0 0 0 1px ${color}`, color } : undefined}
          >
            {RELATIONSHIP_LABELS[kind]}
          </button>
        )
      })}
    </Panel>
  )
}
