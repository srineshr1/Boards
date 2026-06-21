import { useCallback } from 'react'
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Connection,
  type OnSelectionChangeParams,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useDiagramStore } from '../store/diagramStore'
import { useToolStore } from '../store/toolStore'
import { createNode } from '../nodeFactory'
import { nodeTypes } from './nodes'
import { edgeTypes } from './edges'
import { ZoomControl } from './ZoomControl'
import { Toolbar } from './Toolbar'
import { ConnectorPalette } from './ConnectorPalette'
import { SelectionPanel } from './SelectionPanel'
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts'

function CanvasInner() {
  useKeyboardShortcuts()
  const nodes = useDiagramStore((s) => s.nodes)
  const edges = useDiagramStore((s) => s.edges)
  const onNodesChange = useDiagramStore((s) => s.onNodesChange)
  const onEdgesChange = useDiagramStore((s) => s.onEdgesChange)
  const onConnect = useDiagramStore((s) => s.connect)
  const addNode = useDiagramStore((s) => s.addNode)
  const setSelected = useDiagramStore((s) => s.setSelected)
  const commit = useDiagramStore((s) => s.commit)

  const activeTool = useToolStore((s) => s.activeTool)
  const shapeKind = useToolStore((s) => s.shapeKind)
  const connectorKind = useToolStore((s) => s.connectorKind)
  const resetTool = useToolStore((s) => s.resetTool)

  const { screenToFlowPosition } = useReactFlow()

  const handleConnect = useCallback(
    (connection: Connection) => {
      const rel = activeTool === 'connector' ? connectorKind : 'association'
      onConnect(connection, rel)
    },
    [activeTool, connectorKind, onConnect],
  )

  const onSelectionChange = useCallback(
    ({ nodes: selNodes }: OnSelectionChangeParams) => {
      setSelected(selNodes[0]?.id ?? null)
    },
    [setSelected],
  )

  const onPaneClick = useCallback(
    (event: React.MouseEvent) => {
      if (activeTool === 'select' || activeTool === 'pan' || activeTool === 'connector') {
        return
      }
      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY })
      const node = createNode(activeTool, position, { shapeKind })
      if (node) {
        addNode(node)
        resetTool()
      }
    },
    [activeTool, shapeKind, screenToFlowPosition, addNode, resetTool],
  )

  const isCreating =
    activeTool !== 'select' && activeTool !== 'pan' && activeTool !== 'connector'

  return (
    <div
      className="relative h-full w-full"
      data-testid="canvas"
      style={{ cursor: isCreating ? 'crosshair' : undefined }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={handleConnect}
        onSelectionChange={onSelectionChange}
        onPaneClick={onPaneClick}
        onNodeDragStart={() => commit()}
        deleteKeyCode={null}
        connectionMode={ConnectionMode.Loose}
        nodesDraggable={activeTool === 'select'}
        panOnDrag={activeTool === 'pan' ? true : [1, 2]}
        selectionOnDrag={activeTool === 'select'}
        minZoom={0.1}
        maxZoom={4}
        proOptions={{ hideAttribution: true }}
        fitView
        className="bg-canvas"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={22}
          size={1.5}
          color="#2a2a35"
        />
      </ReactFlow>
      <ZoomControl />
      <ConnectorPalette />
      <SelectionPanel />
      <Toolbar />
    </div>
  )
}

/**
 * Infinite, pannable, zoomable canvas backed by React Flow.
 * Wrapped in ReactFlowProvider so descendant controls can use RF hooks.
 */
export function Canvas() {
  return (
    <ReactFlowProvider>
      <CanvasInner />
    </ReactFlowProvider>
  )
}
