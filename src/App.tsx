import { useEffect, useRef, useState } from 'react'
import { TopBar } from './components/TopBar'
import { Canvas } from './components/Canvas'
import { DiagramManagerPanel } from './components/DiagramManagerPanel'
import { ExportMenu } from './components/ExportMenu'
import { useDiagramManager } from './store/diagramManager'
import { useDiagramStore } from './store/diagramStore'

export default function App() {
  const name = useDiagramManager((s) => s.name)
  const ready = useDiagramManager((s) => s.ready)
  const init = useDiagramManager((s) => s.init)
  const rename = useDiagramManager((s) => s.rename)
  const save = useDiagramManager((s) => s.save)

  const [panelOpen, setPanelOpen] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Load persisted diagrams on mount.
  useEffect(() => {
    init()
  }, [init])

  // Debounced auto-save whenever canvas nodes/edges change.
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
    <div className="flex h-full w-full flex-col bg-canvas text-ink">
      <TopBar
        title={name}
        onTitleChange={(t) => rename(t)}
        onOpenDiagrams={() => setPanelOpen(true)}
        rightSlot={<ExportMenu />}
      />
      <main className="relative flex-1 overflow-hidden">
        <Canvas />
        <DiagramManagerPanel open={panelOpen} onClose={() => setPanelOpen(false)} />
        {!ready && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-ink-faint">
            Loading…
          </div>
        )}
      </main>
    </div>
  )
}
