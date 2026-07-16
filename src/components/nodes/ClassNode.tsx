import { memo } from 'react'
import { NodeResizer, type NodeProps } from '@xyflow/react'
import { useDiagramStore, nextId } from '../../store/diagramStore'
import type { ClassMember, ClassNodeData, Visibility } from '../../types'
import { EX } from '../../lib/roughTheme'
import { resolveTextStyle } from '../../lib/textStyle'
import { SketchShape } from '../sketch/SketchShape'
import { NodeHandles } from './NodeHandles'
import { InlineEdit } from './InlineEdit'
import { useNodeSize } from './useNodeSize'

const VIS_CYCLE: Visibility[] = ['+', '-', '#', '~']
const VIS_COLOR: Record<Visibility, string> = {
  '+': '#86efac',
  '-': '#f9a8d4',
  '#': '#fde047',
  '~': '#93c5fd',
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
      <div className="flex-1 font-hand text-[13px] text-ink">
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
        className="nodrag shrink-0 text-ink-faint opacity-0 transition-opacity hover:text-ink group-hover/row:opacity-100"
      >
        ×
      </button>
    </div>
  )
}

function ClassNodeComponent({ id, data, selected }: NodeProps) {
  const d = data as ClassNodeData
  const updateNodeData = useDiagramStore((s) => s.updateNodeData)
  const color = d.color || EX.stroke
  const { width, height } = useNodeSize(id, 200, 150)
  const style = resolveTextStyle(d)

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
    <div className="border-t border-white/15 py-1">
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
        lineClassName="!border-brand"
        handleClassName="!h-2 !w-2 !rounded-sm !border-brand !bg-canvas"
      />
      <div className="pointer-events-none absolute inset-0">
        <SketchShape
          kind="rectangle"
          width={width}
          height={height}
          stroke={color}
          strokeWidth={selected ? 2 : 1.5}
        />
      </div>
      <div className="relative z-[1] overflow-hidden text-ink">
        <div className="px-2 py-1.5">
          {d.stereotype && (
            <div className="font-hand text-[11px] italic text-ink-dim" style={{ textAlign: style.textAlign }}>
              «{d.stereotype}»
            </div>
          )}
          <div
            className="font-hand font-medium"
            style={{ fontSize: style.fontSize }}
          >
            <InlineEdit
              value={d.name}
              onChange={(name) => updateNodeData(id, { name })}
              placeholder="ClassName"
              textAlign={style.textAlign}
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
