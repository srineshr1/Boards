import { useDiagramStore } from '../store/diagramStore'
import type {
  AppEdge,
  AppNode,
  EdgeData,
  RelationshipKind,
  ShapeNodeData,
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
  CheckIcon,
  MinusIcon,
  PlusIcon,
  TrashIcon,
} from './icons'
import { Button, IconButton, Panel, cx } from './ui'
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

const NODE_TITLES: Record<string, string> = {
  text: 'Text',
  sticky: 'Sticky note',
  actor: 'Actor',
  usecase: 'Use case',
  boundary: 'Boundary',
  classNode: 'Class',
}

function nodeTitle(n: AppNode): string {
  if (n.type === 'shape') {
    const shape = (n.data as ShapeNodeData).shape
    if (shape === 'ellipse') return 'Ellipse'
    if (shape === 'diamond') return 'Diamond'
    return 'Rectangle'
  }
  return NODE_TITLES[n.type ?? ''] ?? 'Node'
}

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

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-1 text-[11px] text-ink-faint">{children}</p>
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
      className={cx(
        'focus-ring flex h-8 flex-1 items-center justify-center rounded-md text-sm transition-colors',
        active
          ? 'bg-brand/25 text-ink ring-1 ring-brand/40'
          : 'text-ink-dim hover:bg-white/5 hover:text-ink',
      )}
    >
      {children}
    </button>
  )
}

function Swatches({
  value,
  onPick,
}: {
  value?: string
  onPick: (color: string) => void
}) {
  return (
    <div className="grid grid-cols-8 gap-1.5">
      {SWATCHES.map((c) => {
        const selected = value?.toLowerCase() === c.toLowerCase()
        return (
          <button
            key={c}
            type="button"
            aria-label={`Color ${c}`}
            aria-pressed={selected}
            onClick={() => onPick(c)}
            className={cx(
              'focus-ring relative h-6 w-6 rounded-md transition',
              selected
                ? 'ring-2 ring-white ring-offset-1 ring-offset-surface'
                : 'ring-1 ring-white/10 hover:ring-white/30',
            )}
            style={{ background: c }}
          >
            {selected && (
              <CheckIcon
                width={14}
                height={14}
                className="absolute inset-0 m-auto text-black/75 [filter:drop-shadow(0_0_1px_rgba(255,255,255,0.6))]"
              />
            )}
          </button>
        )
      })}
    </div>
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

  const textStyle = selNode
    ? resolveTextStyle(selNode.data as Record<string, unknown>)
    : null
  const nodeColor = selNode
    ? ((selNode.data as Record<string, unknown>).color as string | undefined)
    : undefined

  return (
    <Panel
      data-testid="selection-panel"
      className={cx(
        'absolute z-chrome animate-fade-in p-2.5 text-sm sm:p-3',
        'bottom-16 left-3 right-3 max-h-[32vh] overflow-y-auto',
        'sm:bottom-auto sm:left-auto sm:right-3 sm:top-16 sm:w-60 sm:max-h-none',
      )}
    >
      {selNode && (
        <div className="space-y-2 sm:space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-dim">
            {nodeTitle(selNode)}
          </h3>

          {nodeHasTextStyle(selNode) && textStyle && (
            <>
              <div>
                <SectionLabel>Horizontal</SectionLabel>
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
                <SectionLabel>Vertical</SectionLabel>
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
                <SectionLabel>Font size</SectionLabel>
                <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-surface-raised/60 p-0.5">
                  <IconButton
                    label="Decrease font size"
                    size="sm"
                    tooltip={false}
                    disabled={textStyle.fontSize <= FONT_SIZE_MIN}
                    onClick={() =>
                      updateNodeData(selNode.id, {
                        fontSize: clampFontSize(textStyle.fontSize - FONT_SIZE_STEP),
                      })
                    }
                  >
                    <MinusIcon width={14} height={14} />
                  </IconButton>
                  <span
                    className="min-w-[2.5rem] text-center text-xs tabular-nums text-ink"
                    data-testid="font-size-value"
                  >
                    {textStyle.fontSize}
                  </span>
                  <IconButton
                    label="Increase font size"
                    size="sm"
                    tooltip={false}
                    disabled={textStyle.fontSize >= FONT_SIZE_MAX}
                    onClick={() =>
                      updateNodeData(selNode.id, {
                        fontSize: clampFontSize(textStyle.fontSize + FONT_SIZE_STEP),
                      })
                    }
                  >
                    <PlusIcon width={14} height={14} />
                  </IconButton>
                </div>
              </div>
            </>
          )}

          {nodeHasColor(selNode) && (
            <div>
              <SectionLabel>Color</SectionLabel>
              <Swatches
                value={nodeColor}
                onPick={(color) => updateNodeData(selNode.id, { color })}
              />
            </div>
          )}

          <Button
            variant="danger"
            className="w-full"
            leadingIcon={<TrashIcon width={15} height={15} />}
            onClick={() => removeNode(selNode.id)}
          >
            Delete node
          </Button>
        </div>
      )}

      {selEdge && !selNode && (
        <EdgeControls edge={selEdge} onChange={(d) => updateEdgeData(selEdge.id, d)} />
      )}
    </Panel>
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
        className="focus-ring w-full rounded-lg border border-white/10 bg-surface-raised px-2 py-1.5 text-sm text-ink outline-none"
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
            className="focus-ring mt-0.5 w-full rounded-md border border-white/10 bg-surface-raised px-2 py-1 text-xs text-ink outline-none"
          />
        </label>
        <label className="flex-1 text-[11px] text-ink-faint">
          Target mult.
          <input
            value={d.targetMultiplicity ?? ''}
            onChange={(e) => onChange({ targetMultiplicity: e.target.value })}
            placeholder="*"
            className="focus-ring mt-0.5 w-full rounded-md border border-white/10 bg-surface-raised px-2 py-1 text-xs text-ink outline-none"
          />
        </label>
      </div>

      <div>
        <SectionLabel>Color</SectionLabel>
        <Swatches value={d.color} onPick={(color) => onChange({ color })} />
      </div>
    </div>
  )
}
