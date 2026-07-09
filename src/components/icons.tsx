import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const base = (props: IconProps) => ({
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  ...props,
})

export const CursorIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 3l6 16 2-7 7-2z" />
  </svg>
)

export const HandIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M8 13V5.5a1.5 1.5 0 013 0V11" />
    <path d="M11 11V4.5a1.5 1.5 0 013 0V11" />
    <path d="M14 11.5V6a1.5 1.5 0 013 0v7" />
    <path d="M17 8.5a1.5 1.5 0 013 0V14a6 6 0 01-6 6h-1.5a6 6 0 01-4.2-1.7L5 15" />
  </svg>
)

export const ShapeIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="5" width="13" height="10" rx="2" />
    <rect x="9" y="11" width="12" height="8" rx="2" fill="currentColor" opacity="0.15" />
  </svg>
)

export const TextIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 6h14" />
    <path d="M12 6v13" />
  </svg>
)

export const StickyIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 4h14v10l-5 5H5z" />
    <path d="M19 14h-5v5" />
  </svg>
)

export const ConnectorIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="5" cy="6" r="2" />
    <circle cx="19" cy="18" r="2" />
    <path d="M7 7.5l10 9" />
  </svg>
)

export const FrameIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M7 3v18M17 3v18M3 7h18M3 17h18" />
  </svg>
)

export const ImageIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="9" r="1.6" />
    <path d="M21 16l-5-5-7 7" />
  </svg>
)

export const ActorIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="5" r="2.4" />
    <path d="M12 7.5V15M6 10h12M12 15l-4 5M12 15l4 5" />
  </svg>
)

export const UseCaseIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <ellipse cx="12" cy="12" rx="9" ry="5.5" />
  </svg>
)

export const BoundaryIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <path d="M4 7h16" />
  </svg>
)

export const ClassIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="4" y="4" width="16" height="16" rx="1.5" />
    <path d="M4 9h16M4 14h16" />
  </svg>
)

export const TrashIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M6 7l1 13h10l1-13" />
  </svg>
)

export const ExportIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 3v12M8 7l4-4 4 4M5 15v4a2 2 0 002 2h10a2 2 0 002-2v-4" />
  </svg>
)

export const PlusIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)

export const FilesIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="4" y="3" width="12" height="15" rx="2" />
    <path d="M8 21h10a2 2 0 002-2V8" />
  </svg>
)

export const UndoIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M9 7L4 12l5 5" />
    <path d="M4 12h11a5 5 0 015 5v1" />
  </svg>
)

export const RedoIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M15 7l5 5-5 5" />
    <path d="M20 12H9a5 5 0 00-5 5v1" />
  </svg>
)

export const SparklesIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 3l1.2 3.6L17 8l-3.8 1.4L12 13l-1.2-3.6L7 8l3.8-1.4L12 3z" />
    <path d="M18 14l0.7 2.1L21 17l-2.3 0.9L18 20l-0.7-2.1L15 17l2.3-0.9L18 14z" />
    <path d="M6 15l0.6 1.8L9 17.5l-2.4 0.7L6 20l-0.6-1.8L3 17.5l2.4-0.7L6 15z" />
  </svg>
)
