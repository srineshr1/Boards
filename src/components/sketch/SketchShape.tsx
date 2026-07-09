export type SketchKind = 'rectangle' | 'ellipse' | 'diamond'

interface SketchShapeProps {
  kind: SketchKind
  width: number
  height: number
  stroke?: string
  fill?: string
  strokeWidth?: number
  className?: string
  style?: React.CSSProperties
}

/**
 * Clean stroked shape (no rough/torn edges). Rounded rects match the
 * Excalidraw-ish board look without multi-stroke wobble.
 */
export function SketchShape({
  kind,
  width,
  height,
  stroke = '#e8e8e8',
  fill = 'none',
  strokeWidth = 1.5,
  className,
  style,
}: SketchShapeProps) {
  const w = Math.max(1, width)
  const h = Math.max(1, height)
  const pad = strokeWidth / 2 + 0.5
  const fillColor = !fill || fill === 'transparent' ? 'none' : fill

  let body: React.ReactNode
  if (kind === 'ellipse') {
    body = (
      <ellipse
        cx={w / 2}
        cy={h / 2}
        rx={Math.max(1, w / 2 - pad)}
        ry={Math.max(1, h / 2 - pad)}
        fill={fillColor}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    )
  } else if (kind === 'diamond') {
    const midX = w / 2
    const midY = h / 2
    const points = `${midX},${pad} ${w - pad},${midY} ${midX},${h - pad} ${pad},${midY}`
    body = (
      <polygon
        points={points}
        fill={fillColor}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    )
  } else {
    const r = Math.min(12, Math.min(w, h) * 0.18)
    body = (
      <rect
        x={pad}
        y={pad}
        width={Math.max(1, w - pad * 2)}
        height={Math.max(1, h - pad * 2)}
        rx={r}
        ry={r}
        fill={fillColor}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    )
  }

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className={className}
      style={{ overflow: 'visible', display: 'block', ...style }}
      aria-hidden
    >
      {body}
    </svg>
  )
}
