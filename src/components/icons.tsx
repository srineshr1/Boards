import type { SVGProps } from 'react'

export type IconProps = SVGProps<SVGSVGElement>

/**
 * Shared icon primitives — 24×24 viewBox, optical 16–18px content,
 * 1.5px stroke. Designed as a single system (not mixed generators).
 */
function icon(props: IconProps) {
  const { width = 18, height = 18, ...rest } = props
  return {
    width,
    height,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
    ...rest,
  }
}

/** Pointer / select — solid arrowhead, crisp Figma-style. */
export const CursorIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path
      d="M5.5 3.5 18 11.2l-5.2 1.4 2.4 6.3-2.5.9-2.4-6.3-4.1 3.7Z"
      fill="currentColor"
      stroke="none"
    />
  </svg>
)

/** Open hand for pan — balanced fingers, slight curl. */
export const HandIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M8 13.5V6.25a1.25 1.25 0 0 1 2.5 0V12" />
    <path d="M10.5 12V5.25a1.25 1.25 0 0 1 2.5 0V12" />
    <path d="M13 12.25V6.5a1.25 1.25 0 0 1 2.5 0v7" />
    <path d="M15.5 9.25a1.25 1.25 0 0 1 2.5 0V14a5.5 5.5 0 0 1-5.5 5.5h-1.1A5.4 5.4 0 0 1 7.4 17.3L5.5 15.2" />
  </svg>
)

/** Rounded rectangle — primary shape tool. */
export const ShapeIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <rect x="4" y="5.5" width="16" height="13" rx="2.5" />
  </svg>
)

/** Classic “T” text mark. */
export const TextIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M5 6.5h14" />
    <path d="M8 6.5V6a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v.5" />
    <path d="M12 5.5v13" />
    <path d="M9.5 18.5h5" />
  </svg>
)

/** Sticky note with folded corner. */
export const StickyIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M6 4.5h10.5A1.5 1.5 0 0 1 18 6v8.2L13.2 19H6A1.5 1.5 0 0 1 4.5 17.5v-12A1.5 1.5 0 0 1 6 4.5Z" />
    <path d="M18 14.2H14a1 1 0 0 0-1 1V19" />
  </svg>
)

/** Connector: two anchors + directional line. */
export const ConnectorIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <circle cx="6.5" cy="6.5" r="2.25" />
    <circle cx="17.5" cy="17.5" r="2.25" />
    <path d="M8.4 8.4 15.6 15.6" />
    <path d="M12.2 15.8h3.8v-3.8" />
  </svg>
)

/** Crop / frame marks. */
export const FrameIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M7.5 3.5v17" />
    <path d="M16.5 3.5v17" />
    <path d="M3.5 7.5h17" />
    <path d="M3.5 16.5h17" />
  </svg>
)

/** Image with mountain + sun. */
export const ImageIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <rect x="3.5" y="5" width="17" height="14" rx="2.25" />
    <circle cx="9" cy="10" r="1.75" />
    <path d="m3.5 15.5 4.2-3.6a1.2 1.2 0 0 1 1.5 0L14 16l2.2-1.8a1.2 1.2 0 0 1 1.5.05L20.5 17" />
  </svg>
)

/** UML stick-figure actor. */
export const ActorIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <circle cx="12" cy="5.5" r="2.5" />
    <path d="M12 8v7.5" />
    <path d="M7.5 11h9" />
    <path d="m12 15.5-3.5 5" />
    <path d="m12 15.5 3.5 5" />
  </svg>
)

/** Use-case ellipse. */
export const UseCaseIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <ellipse cx="12" cy="12" rx="9" ry="5.75" />
  </svg>
)

/** System boundary / package. */
export const BoundaryIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <rect x="4" y="4.5" width="16" height="15" rx="2" />
    <path d="M4 9h16" />
    <path d="M7 6.75h4" />
  </svg>
)

/** Class diagram box with compartments. */
export const ClassIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <rect x="4.5" y="4" width="15" height="16" rx="1.75" />
    <path d="M4.5 9.25h15" />
    <path d="M4.5 14h15" />
    <path d="M7.5 6.6h9" opacity="0.55" />
    <path d="M7.5 11.6h6" opacity="0.45" />
    <path d="M7.5 16.4h7.5" opacity="0.45" />
  </svg>
)

export const TrashIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M4.5 7h15" />
    <path d="M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7" />
    <path d="m6.5 7 .9 11.2a1.5 1.5 0 0 0 1.5 1.3h6.2a1.5 1.5 0 0 0 1.5-1.3L18.5 7" />
    <path d="M10 11v5.5" opacity="0.7" />
    <path d="M14 11v5.5" opacity="0.7" />
  </svg>
)

export const ExportIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M12 4v10.5" />
    <path d="m8.5 8 3.5-3.5L15.5 8" />
    <path d="M5.5 14.5v3A1.5 1.5 0 0 0 7 19h10a1.5 1.5 0 0 0 1.5-1.5v-3" />
  </svg>
)

export const PlusIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M12 5.5v13" />
    <path d="M5.5 12h13" />
  </svg>
)

export const MinusIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M5.5 12h13" />
  </svg>
)

/** Stacked documents — diagram library. */
export const FilesIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M7.5 6.5h7.2A1.8 1.8 0 0 1 16.5 8.3v9.2A1.8 1.8 0 0 1 14.7 19.3H7.5A1.8 1.8 0 0 1 5.7 17.5V8.3A1.8 1.8 0 0 1 7.5 6.5Z" />
    <path d="M9 4.7h7.5A2 2 0 0 1 18.5 6.7v10" />
  </svg>
)

/** Curved undo. */
export const UndoIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M8.5 8.5 4.5 12l4 3.5" />
    <path d="M4.5 12H14a4.5 4.5 0 0 1 0 9h-1.5" />
  </svg>
)

/** Curved redo. */
export const RedoIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="m15.5 8.5 4 3.5-4 3.5" />
    <path d="M19.5 12H10a4.5 4.5 0 0 0 0 9h1.5" />
  </svg>
)

/** Refined sparkle for AI — one primary + two accents. */
export const SparklesIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M12 3.5 13.4 8.1 18 9.5l-4.6 1.4L12 15.5l-1.4-4.6L6 9.5l4.6-1.4L12 3.5Z" />
    <path d="M18.5 14.2 19.2 16.5 21.5 17.2l-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7.7-2.3Z" />
    <path d="M5.5 15.5 6 17.2l1.7.5L6 18.2l-.5 1.7-.5-1.7-1.7-.5L5 17.2l.5-1.7Z" />
  </svg>
)

/** Menu / hamburger. */
export const MenuIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M4.5 7h15" />
    <path d="M4.5 12h15" />
    <path d="M4.5 17h15" />
  </svg>
)

/** Close / X. */
export const CloseIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="m7 7 10 10" />
    <path d="M17 7 7 17" />
  </svg>
)

// ---- Text alignment (selection panel) ------------------------------------

export const AlignLeftIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M4.5 6.5h15" />
    <path d="M4.5 12h10" />
    <path d="M4.5 17.5h13" />
  </svg>
)

export const AlignCenterIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M4.5 6.5h15" />
    <path d="M7 12h10" />
    <path d="M5.5 17.5h13" />
  </svg>
)

export const AlignRightIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M4.5 6.5h15" />
    <path d="M9.5 12h10" />
    <path d="M6.5 17.5h13" />
  </svg>
)

export const AlignTopIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M4.5 5.5h15" />
    <path d="M7 9.5h10" />
    <path d="M8.5 13.5h7" />
    <path d="M9.5 17.5h5" />
  </svg>
)

export const AlignMiddleIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M7 6.5h10" />
    <path d="M4.5 12h15" />
    <path d="M7 17.5h10" />
  </svg>
)

export const AlignBottomIcon = (p: IconProps) => (
  <svg {...icon(p)}>
    <path d="M9.5 6.5h5" />
    <path d="M8.5 10.5h7" />
    <path d="M7 14.5h10" />
    <path d="M4.5 18.5h15" />
  </svg>
)
