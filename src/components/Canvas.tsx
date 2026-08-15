import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  useStore,
  type Connection,
  type OnSelectionChangeParams,
  type XYPosition,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useDiagramStore } from '../store/diagramStore'
import { useDiagramManager } from '../store/diagramManager'
import { useToolStore, type ToolId } from '../store/toolStore'
import {
  createNode,
  DEFAULT_SIZES,
  DRAG_CREATE_TOOLS,
  isDragCreate,
  normalizeRect,
} from '../nodeFactory'
import { nodeTypes } from './nodes'
import { edgeTypes } from './edges'
import { ZoomControl } from './ZoomControl'
import { ConnectorPalette } from './ConnectorPalette'
import { ShapePalette } from './ShapePalette'
import { SelectionPanel } from './SelectionPanel'
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts'
import { EX } from '../lib/roughTheme'
import { SketchShape, type SketchKind } from './sketch/SketchShape'
import { Kbd } from './ui'

interface DraftCreate {
  tool: ToolId
  start: XYPosition
  current: XYPosition
}

function previewKind(tool: ToolId, shapeKind: 'rectangle' | 'ellipse' | 'diamond'): SketchKind {
  if (tool === 'usecase') return 'ellipse'
  if (tool === 'shape') return shapeKind
  return 'rectangle'
}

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

  const { screenToFlowPosition, flowToScreenPosition, fitView, setViewport } = useReactFlow()
  const zoom = useStore((s) => s.transform[2])
  const diagramReady = useDiagramManager((s) => s.ready)
  const currentId = useDiagramManager((s) => s.currentId)
  const [draft, setDraft] = useState<DraftCreate | null>(null)
  const [hover, setHover] = useState<XYPosition | null>(null)
  const draftRef = useRef<DraftCreate | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  draftRef.current = draft

  // Fit existing diagrams once they load. Never zoom past 100% — a single
  // new shape must stay at its real size instead of filling the viewport.
  useEffect(() => {
    if (!diagramReady) return
    const count = useDiagramStore.getState().nodes.length
    const timer = window.setTimeout(() => {
      if (count > 0) {
        void fitView({ padding: 0.2, duration: 180, maxZoom: 1 })
      } else {
        void setViewport({ x: 0, y: 0, zoom: 1 })
      }
    }, 40)
    return () => window.clearTimeout(timer)
  }, [diagramReady, currentId, fitView, setViewport])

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

  const finishDraft = useCallback(
    (d: DraftCreate) => {
      const rect = normalizeRect(d.start, d.current)
      const dragged = isDragCreate(
        flowToScreenPosition(d.start),
        flowToScreenPosition(d.current),
      )
      const defaults = DEFAULT_SIZES[d.tool]

      if (dragged) {
        const width = Math.max(rect.width, 40)
        const height = Math.max(rect.height, 32)
        const node = createNode(d.tool, { x: rect.x, y: rect.y }, {
          shapeKind,
          width,
          height,
          originTopLeft: true,
        })
        if (node) {
          addNode(node)
          resetTool()
        }
      } else {
        // Click without drag → default-sized node centered on start point
        const node = createNode(d.tool, d.start, {
          shapeKind,
          width: defaults?.w,
          height: defaults?.h,
        })
        if (node) {
          addNode(node)
          resetTool()
        }
      }
    },
    [addNode, resetTool, shapeKind, flowToScreenPosition],
  )

  // Window listeners while rubber-banding so drag works outside the pane.
  useEffect(() => {
    if (!draft) return

    const onMove = (e: PointerEvent) => {
      const current = screenToFlowPosition({ x: e.clientX, y: e.clientY })
      setDraft((prev) => (prev ? { ...prev, current } : null))
    }

    const onUp = () => {
      const d = draftRef.current
      setDraft(null)
      if (d) finishDraft(d)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [draft, screenToFlowPosition, finishDraft])

  const onPanePointerDown = useCallback(
    (event: React.PointerEvent) => {
      if (event.button !== 0) return
      if (activeTool === 'select' || activeTool === 'pan' || activeTool === 'connector') {
        return
      }

      // Text / actor: still click-to-place on pointer up via short draft or immediate place
      const start = screenToFlowPosition({ x: event.clientX, y: event.clientY })

      if (DRAG_CREATE_TOOLS.has(activeTool)) {
        event.preventDefault()
        setDraft({ tool: activeTool, start, current: start })
        return
      }

      // Non-drag tools (text, actor, image…): place immediately on pointer down
      const node = createNode(activeTool, start, { shapeKind })
      if (node) {
        addNode(node)
        resetTool()
      }
    },
    [activeTool, shapeKind, screenToFlowPosition, addNode, resetTool],
  )

  const isCreating =
    activeTool !== 'select' && activeTool !== 'pan' && activeTool !== 'connector'

  const onHoverMove = useCallback(
    (event: React.PointerEvent) => {
      if (!isCreating || draft) {
        if (hover) setHover(null)
        return
      }
      const bounds = containerRef.current?.getBoundingClientRect()
      if (!bounds) return
      setHover({ x: event.clientX - bounds.left, y: event.clientY - bounds.top })
    },
    [isCreating, draft, hover],
  )

  // Rubber band in container-local coords (flow → screen → offset by canvas origin)
  let previewScreen: { left: number; top: number; width: number; height: number } | null =
    null
  if (draft && containerRef.current) {
    const bounds = containerRef.current.getBoundingClientRect()
    const a = flowToScreenPosition(draft.start)
    const b = flowToScreenPosition(draft.current)
    const ax = a.x - bounds.left
    const ay = a.y - bounds.top
    const bx = b.x - bounds.left
    const by = b.y - bounds.top
    previewScreen = {
      left: Math.min(ax, bx),
      top: Math.min(ay, by),
      width: Math.max(Math.abs(bx - ax), 2),
      height: Math.max(Math.abs(by - ay), 2),
    }
  }

  const ghostSize = DEFAULT_SIZES[activeTool]
  const ghostScreen =
    isCreating && !draft && hover && ghostSize
      ? {
          left: hover.x - (ghostSize.w * zoom) / 2,
          top: hover.y - (ghostSize.h * zoom) / 2,
          width: ghostSize.w * zoom,
          height: ghostSize.h * zoom,
        }
      : null

  return (
    <div
      ref={containerRef}
      className="canvas-surface relative h-full w-full"
      data-testid="canvas"
      style={{ cursor: isCreating || draft ? 'crosshair' : undefined }}
      onPointerMove={onHoverMove}
      onPointerLeave={() => setHover(null)}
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
        onPaneClick={() => {
          /* creation handled by pointer-down/up drag */
        }}
        onPointerDownCapture={(e) => {
          // Only start create when the event hits the empty pane (not a node/handle)
          const target = e.target as HTMLElement
          if (!target.classList.contains('react-flow__pane')) return
          onPanePointerDown(e)
        }}
        onNodeDragStart={() => commit()}
        deleteKeyCode={null}
        connectionMode={ConnectionMode.Loose}
        nodesDraggable={activeTool === 'select' && !draft}
        panOnDrag={activeTool === 'pan' ? true : draft ? false : [1, 2]}
        selectionOnDrag={activeTool === 'select' && !draft}
        minZoom={0.1}
        maxZoom={4}
        zoomOnDoubleClick={false}
        defaultViewport={{ x: 0, y: 0, zoom: 1 }}
        proOptions={{ hideAttribution: true }}
        className="bg-transparent"
        colorMode="dark"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={26}
          size={1}
          color="rgba(255,255,255,0.07)"
          style={{ backgroundColor: 'transparent' }}
        />
      </ReactFlow>

      {previewScreen && draft && (
        <div
          data-testid="create-preview"
          className="pointer-events-none absolute z-30"
          style={{
            left: previewScreen.left,
            top: previewScreen.top,
            width: previewScreen.width,
            height: previewScreen.height,
          }}
        >
          <SketchShape
            kind={previewKind(draft.tool, shapeKind)}
            width={previewScreen.width}
            height={previewScreen.height}
            stroke={EX.brand}
            strokeWidth={1.5}
          />
        </div>
      )}

      {ghostScreen && (
        <div
          data-testid="create-ghost"
          className="pointer-events-none absolute z-20 opacity-40"
          style={{
            left: ghostScreen.left,
            top: ghostScreen.top,
            width: ghostScreen.width,
            height: ghostScreen.height,
          }}
        >
          <SketchShape
            kind={previewKind(activeTool, shapeKind)}
            width={ghostScreen.width}
            height={ghostScreen.height}
            stroke={EX.brand}
            strokeWidth={1.5}
          />
        </div>
      )}

      {nodes.length === 0 && !draft && (
        <div
          data-testid="empty-hint"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
        >
          <div className="max-w-xs text-center">
            <p className="text-sm text-ink-dim">
              {isCreating ? 'Click to place · drag to size' : 'Pick a tool, then click or drag to place'}
            </p>
            <p className="mt-1.5 flex items-center justify-center gap-1.5 text-[11px] text-ink-faint">
              Hold <Kbd>Space</Kbd> to pan
            </p>
          </div>
        </div>
      )}

      <ZoomControl />
      <ConnectorPalette />
      <ShapePalette />
      <SelectionPanel />
    </div>
  )
}

export function Canvas() {
  return (
    <ReactFlowProvider>
      <CanvasInner />
    </ReactFlowProvider>
  )
}
