import { useEffect, useRef, useState } from 'react'
import { TopBar } from './components/TopBar'
import { Canvas } from './components/Canvas'
import { DiagramManagerPanel } from './components/DiagramManagerPanel'
import { ExportMenu } from './components/ExportMenu'
import { AiPanel } from './components/AiPanel'
import { AiReopenPill } from './components/AiReopenPill'
import { Toolbar } from './components/Toolbar'
import { useDiagramManager } from './store/diagramManager'
import { useDiagramStore } from './store/diagramStore'
import { useAiStore } from './store/aiStore'

export default function App() {
  const name = useDiagramManager((s) => s.name)
  const ready = useDiagramManager((s) => s.ready)
  const init = useDiagramManager((s) => s.init)
  const rename = useDiagramManager((s) => s.rename)
  const save = useDiagramManager((s) => s.save)

  const aiOpen = useAiStore((s) => s.panelOpen)
  const setAiOpen = useAiStore((s) => s.setPanelOpen)

  const [panelOpen, setPanelOpen] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    init()
  }, [init])

  useEffect(() => {
    const unsub = useDiagramStore.subscribe((state, prev) => {
      if (state.nodes === prev.nodes && state.edges === prev.edges) return
      if (!useDiagramManager.getState().ready) return
      if (saveTimer.current) clearTimeout(saveTimer.current)
      saveTimer.current = setTimeout(() => {
        save()
      }, 600)
    })
    return () => {
      unsub()
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [save])

  return (
    <div className="canvas-surface relative h-full w-full overflow-hidden text-ink">
      <main className="absolute inset-0">
        <Canvas />
        <DiagramManagerPanel open={panelOpen} onClose={() => setPanelOpen(false)} />
        <AiPanel open={aiOpen} onClose={() => setAiOpen(false)} />
        <AiReopenPill active={aiOpen} onClick={() => setAiOpen(!aiOpen)} />
        {!ready && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-ink-faint">
            Loading…
          </div>
        )}
      </main>

      {/* Floating chrome over full-bleed canvas */}
      <TopBar
        title={name}
        onTitleChange={(t) => rename(t)}
        onOpenDiagrams={() => setPanelOpen(true)}
        rightSlot={
          <div className="flex items-center gap-2">
            <ExportMenu />
          </div>
        }
      />

      {/* Top-center toolbar. Side gutters keep the diagram menu / export tappable. */}
      <div className="pointer-events-none absolute left-12 right-24 top-3 z-30 sm:left-1/2 sm:right-auto sm:w-[min(40rem,calc(100vw-7.5rem))] sm:-translate-x-1/2">
        <div className="pointer-events-auto no-scrollbar overflow-x-auto">
          <Toolbar />
        </div>
      </div>
    </div>
  )
}
