import { useEffect, useRef, useState } from 'react'
import type { ComponentType, SVGProps } from 'react'
import { useDiagramStore } from '../store/diagramStore'
import { useDiagramManager } from '../store/diagramManager'
import {
  exportJSON,
  exportPNG,
  exportSVG,
  exportPDF,
  importJSON,
} from '../export/exportDiagram'
import {
  ChevronDownIcon,
  CodeIcon,
  DocumentIcon,
  ExportIcon,
  ImageIcon,
  ImportIcon,
} from './icons'
import { Button, Panel, cx } from './ui'

type Icon = ComponentType<SVGProps<SVGSVGElement>>

interface ExportItem {
  label: string
  icon: Icon
  action: () => void | Promise<void>
}

export function ExportMenu() {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const name = useDiagramManager((s) => s.name)
  const importDiagram = useDiagramManager((s) => s.importDiagram)

  const close = () => {
    setOpen(false)
    triggerRef.current?.focus()
  }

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

  const items: ExportItem[] = [
    { label: 'PNG image', icon: ImageIcon, action: () => exportPNG(name, nodes()) },
    { label: 'SVG image', icon: ImageIcon, action: () => exportSVG(name, nodes()) },
    { label: 'PDF document', icon: DocumentIcon, action: () => exportPDF(name, nodes()) },
    {
      label: 'JSON (editable)',
      icon: CodeIcon,
      action: () => exportJSON(name, nodes(), edges()),
    },
  ]

  // Focus the first menu item when the menu opens.
  useEffect(() => {
    if (!open) return
    const first = menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')
    first?.focus()
  }, [open])

  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
      return
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const menuItems = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])') ?? [],
    )
    if (menuItems.length === 0) return
    const current = menuItems.indexOf(document.activeElement as HTMLElement)
    let next = current
    if (e.key === 'ArrowDown') next = current < menuItems.length - 1 ? current + 1 : 0
    else if (e.key === 'ArrowUp') next = current > 0 ? current - 1 : menuItems.length - 1
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = menuItems.length - 1
    menuItems[next]?.focus()
  }

  const itemCls =
    'focus-ring flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13px] text-ink-dim transition-colors duration-150 hover:bg-white/5 hover:text-ink disabled:opacity-50 disabled:hover:bg-transparent'

  return (
    <div className="relative">
      <Button
        ref={triggerRef}
        variant="secondary"
        className="shadow-chrome px-2 sm:px-3"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Export & import"
        title="Export & import"
        onClick={() => setOpen((o) => !o)}
        leadingIcon={<ExportIcon width={15} height={15} />}
        trailingIcon={
          <ChevronDownIcon
            width={14}
            height={14}
            className={cx('hidden transition-transform duration-150 sm:block', open && 'rotate-180')}
          />
        }
      >
        <span className="hidden sm:inline">Export</span>
      </Button>

      {open && (
        <>
          <div className="fixed inset-0 z-overlay" onClick={close} aria-hidden />
          <Panel
            ref={menuRef}
            elevated
            role="menu"
            aria-label="Export and import"
            data-testid="export-menu"
            onKeyDown={onMenuKeyDown}
            className="absolute right-0 top-full z-overlay mt-2 w-52 animate-pop-in p-1.5"
          >
            <p className="px-2 pb-1 pt-0.5 text-[10px] font-medium uppercase tracking-wide text-ink-faint">
              Export as
            </p>
            {items.map((it) => {
              const ItemIcon = it.icon
              return (
                <button
                  key={it.label}
                  role="menuitem"
                  disabled={!!busy}
                  onClick={() => run(it.label, it.action)}
                  className={itemCls}
                >
                  <ItemIcon width={16} height={16} className="text-ink-faint" />
                  <span className="flex-1">{it.label}</span>
                  {busy === it.label && (
                    <span className="text-[10px] text-ink-faint">…</span>
                  )}
                </button>
              )
            })}
            <div className="my-1 h-px bg-white/10" />
            <button
              role="menuitem"
              disabled={!!busy}
              onClick={() => fileRef.current?.click()}
              className={itemCls}
            >
              <ImportIcon width={16} height={16} className="text-ink-faint" />
              <span className="flex-1">Import JSON…</span>
            </button>
            {error && <p className="px-2 py-1 text-[10px] text-accent-pink">{error}</p>}
          </Panel>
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
