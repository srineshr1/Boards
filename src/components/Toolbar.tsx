import type { ComponentType, SVGProps } from 'react'
import { useToolStore, type ToolId } from '../store/toolStore'
import {
  ActorIcon,
  BoundaryIcon,
  ClassIcon,
  ConnectorIcon,
  CursorIcon,
  DiamondShapeIcon,
  EllipseShapeIcon,
  FrameIcon,
  HandIcon,
  RectShapeIcon,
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
  { id: 'pan', label: 'Pan', icon: HandIcon, shortcut: 'H' },
  { id: 'shape', label: 'Shape', icon: RectShapeIcon, shortcut: 'R' },
  { id: 'text', label: 'Text', icon: TextIcon, shortcut: 'T' },
  { id: 'sticky', label: 'Sticky note', icon: StickyIcon, shortcut: 'N' },
  { id: 'connector', label: 'Connector', icon: ConnectorIcon, shortcut: 'C' },
]

const umlTools: ToolDef[] = [
  { id: 'actor', label: 'Actor', icon: ActorIcon, shortcut: 'A' },
  { id: 'usecase', label: 'Use case', icon: UseCaseIcon, shortcut: 'U' },
  { id: 'boundary', label: 'System boundary', icon: BoundaryIcon, shortcut: 'B' },
  { id: 'classNode', label: 'Class', icon: ClassIcon, shortcut: 'K' },
]

const extraTools: ToolDef[] = [{ id: 'frame', label: 'Frame', icon: FrameIcon, shortcut: 'F' }]

function shapeIcon(kind: 'rectangle' | 'ellipse' | 'diamond'): Icon {
  if (kind === 'ellipse') return EllipseShapeIcon
  if (kind === 'diamond') return DiamondShapeIcon
  return RectShapeIcon
}

function ToolButton({ tool }: { tool: ToolDef }) {
  const activeTool = useToolStore((s) => s.activeTool)
  const setTool = useToolStore((s) => s.setTool)
  const shapeKind = useToolStore((s) => s.shapeKind)
  const active = activeTool === tool.id
  const Icon = tool.id === 'shape' ? shapeIcon(shapeKind) : tool.icon

  return (
    <IconButton
      label={tool.label}
      shortcut={tool.shortcut}
      active={active}
      tooltip={!active}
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
      className="pointer-events-auto flex h-8 w-max items-center gap-0.5 px-1"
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
