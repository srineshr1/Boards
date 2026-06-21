import { useDiagramStore } from '../store/diagramStore'
import type { AppEdge, AppNode, EdgeData, RelationshipKind } from '../types'
import {
  RELATIONSHIP_LABELS,
  RELATIONSHIP_STYLES,
} from './edges/relationshipStyles'

const SWATCHES = [
  '#a855f7',
  '#3b82f6',
  '#22c55e',
  '#f97316',
  '#ec4899',
  '#eab308',
  '#9a9aab',
]

const REL_ORDER: RelationshipKind[] = [
  'association',
  'dependency',
  'generalization',
  'aggregation',
  'composition',
  'include',
  'extend',
]

function nodeHasColor(n: AppNode): boolean {
  return ['shape', 'usecase', 'sticky', 'classNode'].includes(n.type ?? '')
}

export function SelectionPanel() {
  const nodes = useDiagramStore((s) => s.nodes)
  const edges = useDiagramStore((s) => s.edges)
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)
  const updateEdgeData = useDiagramStore((s) => s.updateEdgeData)
  const removeNode = useDiagramStore((s) => s.removeNode)

  const selNode = nodes.find((n) => (n as { selected?: boolean }).selected)
  const selEdge = edges.find((e) => (e as { selected?: boolean }).selected)

  if (!selNode && !selEdge) return null

  return (
    <aside
      data-testid="selection-panel"
      className="absolute right-3 top-3 z-20 w-60 rounded-xl border border-surface-border bg-surface/95 p-3 text-sm shadow-toolbar backdrop-blur"
    >
      {selNode && (
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-dim">
            {selNode.type} node
          </h3>
          {nodeHasColor(selNode) && (
            <div>
              <p className="mb-1 text-[11px] text-ink-faint">Color</p>
              <div className="flex flex-wrap gap-1.5">
                {SWATCHES.map((c) => (
                  <button
                    key={c}
                    aria-label={`Color ${c}`}
                    onClick={() => updateNodeData(selNode.id, { color: c })}
                    className="h-6 w-6 rounded-md ring-1 ring-white/10"
                    style={{ background: c }}
                  />
                ))}
              </div>
            </div>
          )}
          <button
            onClick={() => removeNode(selNode.id)}
            className="w-full rounded-lg px-2 py-1.5 text-xs font-medium text-accent-pink ring-1 ring-accent-pink/40 hover:bg-accent-pink/10"
          >
            Delete node
          </button>
        </div>
      )}

      {selEdge && !selNode && (
        <EdgeControls edge={selEdge} onChange={(d) => updateEdgeData(selEdge.id, d)} />
      )}
    </aside>
  )
}

function EdgeControls({
  edge,
  onChange,
}: {
  edge: AppEdge
  onChange: (data: Partial<EdgeData>) => void
}) {
  const d = (edge.data ?? {}) as EdgeData
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-dim">
        Relationship
      </h3>
      <select
        aria-label="Relationship type"
        value={d.relationship ?? 'association'}
        onChange={(e) => {
          const rel = e.target.value as RelationshipKind
          onChange({ relationship: rel, color: RELATIONSHIP_STYLES[rel].defaultColor })
        }}
        className="w-full rounded-lg border border-surface-border bg-surface-raised px-2 py-1.5 text-sm text-ink outline-none"
      >
        {REL_ORDER.map((r) => (
          <option key={r} value={r}>
            {RELATIONSHIP_LABELS[r]}
          </option>
        ))}
      </select>

      <div className="flex gap-2">
        <label className="flex-1 text-[11px] text-ink-faint">
          Source mult.
          <input
            value={d.sourceMultiplicity ?? ''}
            onChange={(e) => onChange({ sourceMultiplicity: e.target.value })}
            placeholder="1"
            className="mt-0.5 w-full rounded-md border border-surface-border bg-surface-raised px-2 py-1 text-xs text-ink outline-none"
          />
        </label>
        <label className="flex-1 text-[11px] text-ink-faint">
          Target mult.
          <input
            value={d.targetMultiplicity ?? ''}
            onChange={(e) => onChange({ targetMultiplicity: e.target.value })}
            placeholder="*"
            className="mt-0.5 w-full rounded-md border border-surface-border bg-surface-raised px-2 py-1 text-xs text-ink outline-none"
          />
        </label>
      </div>

      <div>
        <p className="mb-1 text-[11px] text-ink-faint">Color</p>
        <div className="flex flex-wrap gap-1.5">
          {SWATCHES.map((c) => (
            <button
              key={c}
              aria-label={`Color ${c}`}
              onClick={() => onChange({ color: c })}
              className="h-6 w-6 rounded-md ring-1 ring-white/10"
              style={{ background: c }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
