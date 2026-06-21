import { getNodesBounds, getViewportForBounds } from '@xyflow/react'
import type { AppEdge, AppNode } from '../types'

const CANVAS_BG = '#0b0b0f'
const PADDING = 40

export interface DiagramFile {
  app: 'boards'
  version: 1
  name: string
  nodes: AppNode[]
  edges: AppEdge[]
}

function triggerDownload(href: string, filename: string) {
  const a = document.createElement('a')
  a.href = href
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}

function safeName(name: string): string {
  return (name || 'diagram').replace(/[^\w.-]+/g, '_')
}

// ---- JSON -----------------------------------------------------------------

export function exportJSON(name: string, nodes: AppNode[], edges: AppEdge[]) {
  const payload: DiagramFile = { app: 'boards', version: 1, name, nodes, edges }
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  triggerDownload(url, `${safeName(name)}.json`)
  URL.revokeObjectURL(url)
}

async function readFileText(file: File): Promise<string> {
  if (typeof file.text === 'function') return file.text()
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read file'))
    reader.readAsText(file)
  })
}

export async function importJSON(file: File): Promise<DiagramFile> {
  const text = await readFileText(file)
  const data = JSON.parse(text)
  if (!data || !Array.isArray(data.nodes) || !Array.isArray(data.edges)) {
    throw new Error('Invalid diagram file: missing nodes/edges arrays.')
  }
  return {
    app: 'boards',
    version: 1,
    name: typeof data.name === 'string' ? data.name : 'Imported Diagram',
    nodes: data.nodes,
    edges: data.edges,
  }
}

// ---- Image (PNG / SVG) ----------------------------------------------------

function viewportEl(): HTMLElement {
  const el = document.querySelector<HTMLElement>('.react-flow__viewport')
  if (!el) throw new Error('Canvas viewport not found.')
  return el
}

function computeRenderProps(nodes: AppNode[]) {
  const bounds = getNodesBounds(nodes)
  const width = Math.max(bounds.width + PADDING * 2, 200)
  const height = Math.max(bounds.height + PADDING * 2, 200)
  const viewport = getViewportForBounds(bounds, width, height, 0.5, 2, PADDING)
  return {
    width: Math.round(width),
    height: Math.round(height),
    style: {
      width: `${Math.round(width)}px`,
      height: `${Math.round(height)}px`,
      transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
    },
  }
}

export async function exportPNG(name: string, nodes: AppNode[]) {
  const { toPng } = await import('html-to-image')
  const { width, height, style } = computeRenderProps(nodes)
  const dataUrl = await toPng(viewportEl(), {
    backgroundColor: CANVAS_BG,
    width,
    height,
    pixelRatio: 2,
    style,
  })
  triggerDownload(dataUrl, `${safeName(name)}.png`)
}

export async function exportSVG(name: string, nodes: AppNode[]) {
  const { toSvg } = await import('html-to-image')
  const { width, height, style } = computeRenderProps(nodes)
  const dataUrl = await toSvg(viewportEl(), {
    backgroundColor: CANVAS_BG,
    width,
    height,
    style,
  })
  triggerDownload(dataUrl, `${safeName(name)}.svg`)
}

export async function exportPDF(name: string, nodes: AppNode[]) {
  const { toPng } = await import('html-to-image')
  const { jsPDF } = await import('jspdf')
  const { width, height, style } = computeRenderProps(nodes)
  const dataUrl = await toPng(viewportEl(), {
    backgroundColor: CANVAS_BG,
    width,
    height,
    pixelRatio: 2,
    style,
  })
  const orientation = width >= height ? 'landscape' : 'portrait'
  const pdf = new jsPDF({ orientation, unit: 'px', format: [width, height] })
  pdf.addImage(dataUrl, 'PNG', 0, 0, width, height)
  pdf.save(`${safeName(name)}.pdf`)
}
