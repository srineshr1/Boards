import type { ComponentType, SVGProps } from 'react'
import { useToolStore, type ToolId } from '../store/toolStore'
import { useDiagramStore } from '../store/diagramStore'
import {
  ActorIcon,
  BoundaryIcon,
  ClassIcon,
  ConnectorIcon,
  CursorIcon,
  FrameIcon,
  HandIcon,
  ImageIcon,
  RedoIcon,
  ShapeIcon,
  StickyIcon,
  TextIcon,
  UndoIcon,
  UseCaseIcon,
} from './icons'

type Icon = ComponentType<SVGProps<SVGSVGElement>>

interface ToolDef {
  id: ToolId
  label: string
  icon: Icon
  accent?: string
}

const freeformTools: ToolDef[] = [
  { id: 'select', label: 'Select', icon: CursorIcon },
  { id: 'pan', label: 'Pan', icon: HandIcon },
  { id: 'shape', label: 'Shape', icon: ShapeIcon },
  { id: 'text', label: 'Text', icon: TextIcon },
  { id: 'sticky', label: 'Sticky note', icon: StickyIcon, accent: '#eab308' },
  { id: 'connector', label: 'Connector', icon: ConnectorIcon, accent: '#ec4899' },
]

const umlTools: ToolDef[] = [
  { id: 'actor', label: 'Actor', icon: ActorIcon, accent: '#3b82f6' },
  { id: 'usecase', label: 'Use case', icon: UseCaseIcon, accent: '#a855f7' },
  { id: 'boundary', label: 'System boundary', icon: BoundaryIcon, accent: '#62626f' },
  { id: 'classNode', label: 'Class', icon: ClassIcon, accent: '#22c55e' },
]

const extraTools: ToolDef[] = [
  { id: 'frame', label: 'Frame', icon: FrameIcon },
  { id: 'image', label: 'Image', icon: ImageIcon },
]

function ToolButton({ tool }: { tool: ToolDef }) {
  const activeTool = useToolStore((s) => s.activeTool)
  const setTool = useToolStore((s) => s.setTool)
  const active = activeTool === tool.id
  const Icon = tool.icon

  return (
    <button
      type="button"
      title={tool.label}
      aria-label={tool.label}
      aria-pressed={active}
      data-tool={tool.id}
      onClick={() => setTool(tool.id)}
      className={[
        'relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors',
        active
          ? 'bg-surface-raised text-ink ring-1 ring-accent-violet shadow-glow-violet'
          : 'text-ink-dim hover:bg-surface-raised hover:text-ink',
      ].join(' ')}
      style={active && tool.accent ? { color: tool.accent } : undefined}
    >
      <Icon />
    </button>
  )
}

function Divider() {
  return <div className="mx-1 h-7 w-px bg-surface-border" />
}

function HistoryControls() {
  const undo = useDiagramStore((s) => s.undo)
  const redo = useDiagramStore((s) => s.redo)
  const canUndo = useDiagramStore((s) => s.past.length > 0)
  const canRedo = useDiagramStore((s) => s.future.length > 0)

  return (
    <>
      <button
        type="button"
        aria-label="Undo"
        title="Undo (Ctrl+Z)"
        disabled={!canUndo}
        onClick={() => undo()}
        className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-dim transition-colors hover:bg-surface-raised hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent"
      >
        <UndoIcon />
      </button>
      <button
        type="button"
        aria-label="Redo"
        title="Redo (Ctrl+Shift+Z)"
        disabled={!canRedo}
        onClick={() => redo()}
        className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-dim transition-colors hover:bg-surface-raised hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent"
      >
        <RedoIcon />
      </button>
    </>
  )
}

/**
 * Floating bottom-center toolbar. Groups freeform tools, UML tools, and
 * extras, backed by the tool store.
 */
export function Toolbar() {
  return (
    <div
      data-testid="toolbar"
      className="pointer-events-auto absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-surface-border bg-surface/95 px-2 py-1.5 shadow-toolbar backdrop-blur"
    >
      {freeformTools.map((t) => (
        <ToolButton key={t.id} tool={t} />
      ))}
      <Divider />
      {umlTools.map((t) => (
        <ToolButton key={t.id} tool={t} />
      ))}
      <Divider />
      {extraTools.map((t) => (
        <ToolButton key={t.id} tool={t} />
      ))}
      <Divider />
      <HistoryControls />
    </div>
  )
}
