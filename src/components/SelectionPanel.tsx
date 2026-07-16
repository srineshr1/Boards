import { useDiagramStore } from '../store/diagramStore'
import type {
  AppEdge,
  AppNode,
  EdgeData,
  RelationshipKind,
  TextAlign,
  VerticalAlign,
} from '../types'
import {
  RELATIONSHIP_LABELS,
  RELATIONSHIP_STYLES,
} from './edges/relationshipStyles'
import {
  clampFontSize,
  FONT_SIZE_MAX,
  FONT_SIZE_MIN,
  FONT_SIZE_STEP,
  resolveTextStyle,
} from '../lib/textStyle'
import {
  AlignBottomIcon,
  AlignCenterIcon,
  AlignLeftIcon,
  AlignMiddleIcon,
  AlignRightIcon,
  AlignTopIcon,
  MinusIcon,
  PlusIcon,
} from './icons'
import type { ComponentType, SVGProps } from 'react'

const SWATCHES = [
  '#e8e8e8',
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

type Icon = ComponentType<SVGProps<SVGSVGElement>>

const H_ALIGN: { id: TextAlign; label: string; Icon: Icon }[] = [
  { id: 'left', label: 'Align left', Icon: AlignLeftIcon },
  { id: 'center', label: 'Align center', Icon: AlignCenterIcon },
  { id: 'right', label: 'Align right', Icon: AlignRightIcon },
]

const V_ALIGN: { id: VerticalAlign; label: string; Icon: Icon }[] = [
  { id: 'top', label: 'Align top', Icon: AlignTopIcon },
  { id: 'middle', label: 'Align middle', Icon: AlignMiddleIcon },
  { id: 'bottom', label: 'Align bottom', Icon: AlignBottomIcon },
]

function nodeHasColor(n: AppNode): boolean {
  return ['shape', 'usecase', 'sticky', 'classNode'].includes(n.type ?? '')
}

function nodeHasTextStyle(n: AppNode): boolean {
  return [
    'shape',
    'usecase',
    'sticky',
    'text',
    'actor',
    'boundary',
    'classNode',
  ].includes(n.type ?? '')
}

function SegmentedButton({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={onClick}
      className={[
        'flex h-8 flex-1 items-center justify-center rounded-md text-sm transition-colors',
        active
          ? 'bg-brand/30 text-ink ring-1 ring-brand/50'
          : 'text-ink-dim hover:bg-white/5 hover:text-ink',
      ].join(' ')}
    >
      {children}
    </button>
  )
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

  const textStyle = selNode ? resolveTextStyle(selNode.data as Record<string, unknown>) : null

  return (
    <aside
      data-testid="selection-panel"
      className="absolute right-3 top-16 z-20 w-60 rounded-xl border border-white/10 bg-surface/95 p-3 text-sm shadow-toolbar backdrop-blur-md"
    >
      {selNode && (
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-dim">
            {selNode.type} node
          </h3>

          {nodeHasTextStyle(selNode) && textStyle && (
            <>
              <div>
                <p className="mb-1 text-[11px] text-ink-faint">Horizontal</p>
                <div
                  className="flex gap-0.5 rounded-lg border border-white/10 bg-surface-raised/60 p-0.5"
                  role="group"
                  aria-label="Text alignment"
                >
                  {H_ALIGN.map((a) => (
                    <SegmentedButton
                      key={a.id}
                      active={textStyle.textAlign === a.id}
                      label={a.label}
                      onClick={() => updateNodeData(selNode.id, { textAlign: a.id })}
                    >
                      <a.Icon width={16} height={16} />
                    </SegmentedButton>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1 text-[11px] text-ink-faint">Vertical</p>
                <div
                  className="flex gap-0.5 rounded-lg border border-white/10 bg-surface-raised/60 p-0.5"
                  role="group"
                  aria-label="Vertical alignment"
                >
                  {V_ALIGN.map((a) => (
                    <SegmentedButton
                      key={a.id}
                      active={textStyle.verticalAlign === a.id}
                      label={a.label}
                      onClick={() => updateNodeData(selNode.id, { verticalAlign: a.id })}
                    >
                      <a.Icon width={16} height={16} />
                    </SegmentedButton>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1 text-[11px] text-ink-faint">Font size</p>
                <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-surface-raised/60 p-0.5">
                  <button
                    type="button"
                    aria-label="Decrease font size"
                    disabled={textStyle.fontSize <= FONT_SIZE_MIN}
                    onClick={() =>
                      updateNodeData(selNode.id, {
                        fontSize: clampFontSize(textStyle.fontSize - FONT_SIZE_STEP),
                      })
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-md text-ink-dim hover:bg-white/5 hover:text-ink disabled:opacity-30"
                  >
                    <MinusIcon width={14} height={14} />
                  </button>
                  <span
                    className="min-w-[2.5rem] text-center text-xs tabular-nums text-ink"
                    data-testid="font-size-value"
                  >
                    {textStyle.fontSize}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase font size"
                    disabled={textStyle.fontSize >= FONT_SIZE_MAX}
                    onClick={() =>
                      updateNodeData(selNode.id, {
                        fontSize: clampFontSize(textStyle.fontSize + FONT_SIZE_STEP),
                      })
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-md text-ink-dim hover:bg-white/5 hover:text-ink disabled:opacity-30"
                  >
                    <PlusIcon width={14} height={14} />
                  </button>
                </div>
              </div>
            </>
          )}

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
