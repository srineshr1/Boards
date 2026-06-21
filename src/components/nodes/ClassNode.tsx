import { memo } from 'react'
import { NodeResizer, type NodeProps } from '@xyflow/react'
import { useDiagramStore, nextId } from '../../store/diagramStore'
import type { ClassMember, ClassNodeData, Visibility } from '../../types'
import { NodeHandles } from './NodeHandles'
import { InlineEdit } from './InlineEdit'

const VIS_CYCLE: Visibility[] = ['+', '-', '#', '~']
const VIS_COLOR: Record<Visibility, string> = {
  '+': '#22c55e',
  '-': '#ec4899',
  '#': '#eab308',
  '~': '#3b82f6',
}

function nextVisibility(v: Visibility): Visibility {
  return VIS_CYCLE[(VIS_CYCLE.indexOf(v) + 1) % VIS_CYCLE.length]
}

function MemberRow({
  member,
  onChange,
  onCycleVis,
  onRemove,
}: {
  member: ClassMember
  onChange: (text: string) => void
  onCycleVis: () => void
  onRemove: () => void
}) {
  return (
    <div className="group/row flex items-center gap-1 px-2 py-0.5 text-xs">
      <button
        type="button"
        title="Cycle visibility"
        onClick={onCycleVis}
        className="nodrag w-3 shrink-0 text-center font-bold"
        style={{ color: VIS_COLOR[member.visibility] }}
      >
        {member.visibility}
      </button>
      <div className="flex-1 font-mono text-ink">
        <InlineEdit
          value={member.text}
          onChange={onChange}
          placeholder="member"
          className="!text-left"
        />
      </div>
      <button
        type="button"
        title="Remove"
        onClick={onRemove}
        className="nodrag shrink-0 text-ink-faint opacity-0 transition-opacity hover:text-accent-pink group-hover/row:opacity-100"
      >
        ×
      </button>
    </div>
  )
}

function ClassNodeComponent({ id, data, selected }: NodeProps) {
  const d = data as ClassNodeData
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)
  const color = d.color || '#22c55e'

  const setMembers = (key: 'attributes' | 'methods', members: ClassMember[]) =>
    updateNodeData(id, { [key]: members })

  const updateMember = (
    key: 'attributes' | 'methods',
    memberId: string,
    patch: Partial<ClassMember>,
  ) => {
    setMembers(
      key,
      d[key].map((m) => (m.id === memberId ? { ...m, ...patch } : m)),
    )
  }

  const addMember = (key: 'attributes' | 'methods') => {
    setMembers(key, [
      ...d[key],
      { id: nextId('m'), visibility: '+', text: key === 'methods' ? 'method()' : 'field' },
    ])
  }

  const removeMember = (key: 'attributes' | 'methods', memberId: string) => {
    setMembers(
      key,
      d[key].filter((m) => m.id !== memberId),
    )
  }

  const Compartment = ({ kind }: { kind: 'attributes' | 'methods' }) => (
    <div className="border-t border-surface-border py-1">
      {d[kind].map((m) => (
        <MemberRow
          key={m.id}
          member={m}
          onChange={(text) => updateMember(kind, m.id, { text })}
          onCycleVis={() =>
            updateMember(kind, m.id, { visibility: nextVisibility(m.visibility) })
          }
          onRemove={() => removeMember(kind, m.id)}
        />
      ))}
      <button
        type="button"
        onClick={() => addMember(kind)}
        className="nodrag mx-2 mt-0.5 text-[10px] text-ink-faint hover:text-ink-dim"
      >
        + add {kind === 'methods' ? 'method' : 'attribute'}
      </button>
    </div>
  )

  return (
    <div className="group relative h-full w-full">
      <NodeResizer
        isVisible={selected}
        minWidth={160}
        minHeight={90}
        lineClassName="!border-accent-violet"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !border-accent-violet !bg-canvas"
      />
      <div
        className="overflow-hidden rounded-lg bg-surface text-ink"
        style={{
          border: `1.5px solid ${color}`,
          boxShadow: selected ? `0 0 16px ${color}55` : '0 8px 24px rgba(0,0,0,0.45)',
        }}
      >
        <div
          className="px-2 py-1.5 text-center"
          style={{ background: `${color}1f` }}
        >
          {d.stereotype && (
            <div className="text-[10px] italic text-ink-dim">«{d.stereotype}»</div>
          )}
          <div className="text-sm font-bold">
            <InlineEdit
              value={d.name}
              onChange={(name) => updateNodeData(id, { name })}
              placeholder="ClassName"
            />
          </div>
        </div>
        <Compartment kind="attributes" />
        <Compartment kind="methods" />
      </div>
      <NodeHandles />
    </div>
  )
}

export const ClassNode = memo(ClassNodeComponent)
