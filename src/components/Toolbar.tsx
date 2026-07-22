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
import { Divider, IconButton, Panel } from './ui'

type Icon = ComponentType<SVGProps<SVGSVGElement>>

interface ToolDef {
  id: ToolId
  label: string
  icon: Icon
  /** Keyboard shortcut, when one exists (see useKeyboardShortcuts). */
  shortcut?: string
}

const freeformTools: ToolDef[] = [
  { id: 'select', label: 'Select', icon: CursorIcon, shortcut: 'V' },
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
    <IconButton
      label={tool.label}
      shortcut={tool.shortcut}
      active={active}
      size="sm"
      tooltipSide="bottom"
      data-tool={tool.id}
      onClick={() => setTool(tool.id)}
    >
      <Icon width={16} height={16} />
    </IconButton>
  )
}

/**
 * Floating top-center toolbar — Excalidraw chrome layout.
 * Outer height is h-8 to match TopBar action buttons.
 */
export function Toolbar() {
  return (
    <Panel
      data-testid="toolbar"
      className="pointer-events-auto flex h-8 items-center gap-0.5 px-1"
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
    </Panel>
  )
}
