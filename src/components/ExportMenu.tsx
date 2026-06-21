import { useRef, useState } from 'react'
import { useDiagramStore } from '../store/diagramStore'
import { useDiagramManager } from '../store/diagramManager'
import {
  exportJSON,
  exportPNG,
  exportSVG,
  exportPDF,
  importJSON,
} from '../export/exportDiagram'
import { ExportIcon } from './icons'

export function ExportMenu() {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const name = useDiagramManager((s) => s.name)
  const importDiagram = useDiagramManager((s) => s.importDiagram)

  const run = async (label: string, fn: () => void | Promise<void>) => {
    setError(null)
    setBusy(label)
    try {
      await fn()
      setOpen(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Export failed')
    } finally {
      setBusy(null)
    }
  }

  const nodes = () => useDiagramStore.getState().nodes
  const edges = () => useDiagramStore.getState().edges

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    await run('Importing', async () => {
      const data = await importJSON(file)
      await importDiagram(data.name, data.nodes, data.edges)
    })
  }

  const items: { label: string; action: () => void | Promise<void> }[] = [
    { label: 'PNG image', action: () => exportPNG(name, nodes()) },
    { label: 'SVG image', action: () => exportSVG(name, nodes()) },
    { label: 'PDF document', action: () => exportPDF(name, nodes()) },
    { label: 'JSON (editable)', action: () => exportJSON(name, nodes(), edges()) },
  ]

  return (
    <div className="relative">
      <button
        aria-label="Export"
        title="Export & import"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-md bg-surface-raised px-2.5 py-1.5 text-xs font-medium text-ink-dim ring-1 ring-surface-border hover:text-ink"
      >
        <ExportIcon width={15} height={15} />
        Export
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden />
          <div
            data-testid="export-menu"
            className="absolute right-0 top-full z-50 mt-1 w-48 rounded-xl border border-surface-border bg-surface p-1.5 shadow-toolbar"
          >
            <p className="px-2 py-1 text-[10px] uppercase tracking-wide text-ink-faint">
              Export as
            </p>
            {items.map((it) => (
              <button
                key={it.label}
                disabled={!!busy}
                onClick={() => run(it.label, it.action)}
                className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm text-ink-dim hover:bg-surface-raised hover:text-ink disabled:opacity-50"
              >
                {it.label}
                {busy === it.label && <span className="text-[10px]">…</span>}
              </button>
            ))}
            <div className="my-1 h-px bg-surface-border" />
            <button
              disabled={!!busy}
              onClick={() => fileRef.current?.click()}
              className="w-full rounded-lg px-2 py-1.5 text-left text-sm text-ink-dim hover:bg-surface-raised hover:text-ink disabled:opacity-50"
            >
              Import JSON…
            </button>
            {error && (
              <p className="px-2 py-1 text-[10px] text-accent-pink">{error}</p>
            )}
          </div>
        </>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={onFile}
      />
    </div>
  )
}
