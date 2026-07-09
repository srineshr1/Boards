import type { ComponentType, SVGProps } from 'react'
import { useToolStore, type ToolId } from '../store/toolStore'
import {
  ActorIcon,
  BoundaryIcon,
  ClassIcon,
  ConnectorIcon,
  CursorIcon,
  FrameIcon,
  HandIcon,
  ImageIcon,
  ShapeIcon,
  StickyIcon,
  TextIcon,
  UseCaseIcon,
} from './icons'

type Icon = ComponentType<SVGProps<SVGSVGElement>>

interface ToolDef {
  id: ToolId
  label: string
  icon: Icon
}

const freeformTools: ToolDef[] = [
  { id: 'select', label: 'Select', icon: CursorIcon },
  { id: 'pan', label: 'Pan', icon: HandIcon },
  { id: 'shape', label: 'Shape', icon: ShapeIcon },
  { id: 'text', label: 'Text', icon: TextIcon },
  { id: 'sticky', label: 'Sticky note', icon: StickyIcon },
  { id: 'connector', label: 'Connector', icon: ConnectorIcon },
]

const umlTools: ToolDef[] = [
  { id: 'actor', label: 'Actor', icon: ActorIcon },
  { id: 'usecase', label: 'Use case', icon: UseCaseIcon },
  { id: 'boundary', label: 'System boundary', icon: BoundaryIcon },
  { id: 'classNode', label: 'Class', icon: ClassIcon },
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
        'relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors',
        active
          ? 'bg-brand/25 text-ink'
          : 'text-ink-dim hover:bg-white/5 hover:text-ink',
      ].join(' ')}
    >
      <Icon width={18} height={18} strokeWidth={1.6} />
    </button>
  )
}

function Divider() {
  return <div className="mx-0.5 h-6 w-px bg-white/10" />
}

/**
 * Floating top-center toolbar — Excalidraw chrome layout.
 */
export function Toolbar() {
  return (
    <div
      data-testid="toolbar"
      className="pointer-events-auto flex items-center gap-0.5 rounded-xl border border-white/10 bg-surface/95 px-1.5 py-1 shadow-toolbar backdrop-blur-md"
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
    </div>
  )
}
