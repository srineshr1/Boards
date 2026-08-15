import type { ComponentType, SVGProps } from 'react'
import {
  AlignCenter,
  AlignCenterHorizontal,
  AlignEndHorizontal,
  AlignLeft,
  AlignRight,
  AlignStartHorizontal,
  Check,
  ChevronDown,
  Circle,
  Code,
  Diamond,
  Download,
  Eraser,
  FileText,
  Files,
  Frame,
  Hand,
  Image as ImageGlyph,
  Menu,
  Minus,
  MousePointer2,
  PersonStanding,
  Plus,
  Redo2,
  Settings,
  Share2,
  Sparkles,
  Spline,
  Square,
  StickyNote,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
  type LucideProps,
} from 'lucide-react'

export type IconProps = SVGProps<SVGSVGElement>

/**
 * Icon system — polished Lucide (https://lucide.dev) glyphs wrapped to share a
 * single optical size + stroke weight across all app chrome. UML-specific
 * glyphs that Lucide doesn't ship (use-case, boundary, class) are hand-drawn
 * below in the same 24×24 / round-cap style so the set stays cohesive.
 */
const DEFAULT_SIZE = 18
const STROKE_WIDTH = 1.75

/** Wrap a Lucide icon with our shared defaults; callers can still override. */
function make(Base: ComponentType<LucideProps>) {
  return function Icon(p: IconProps) {
    return (
      <Base size={DEFAULT_SIZE} strokeWidth={STROKE_WIDTH} {...(p as LucideProps)} />
    )
  }
}

// ---- Toolbar / freeform tools ---------------------------------------------

/** Pointer / select. */
export const CursorIcon = make(MousePointer2)
/** Open hand for pan. */
export const HandIcon = make(Hand)
/** Rounded rectangle — primary shape tool. */
export const ShapeIcon = make(Square)
export const RectShapeIcon = make(Square)
export const EllipseShapeIcon = make(Circle)
export const DiamondShapeIcon = make(Diamond)
/** Classic “T” text mark. */
export const TextIcon = make(Type)
/** Sticky note. */
export const StickyIcon = make(StickyNote)
/** Connector — curve with anchor points. */
export const ConnectorIcon = make(Spline)
/** Crop / frame marks. */
export const FrameIcon = make(Frame)
/** Image with mountain + sun. */
export const ImageIcon = make(ImageGlyph)

// ---- UML tools ------------------------------------------------------------

/** UML actor — clean standing stick figure. */
export const ActorIcon = make(PersonStanding)

/** Base attrs for the hand-drawn UML glyphs (matches Lucide styling). */
function umlIcon(p: IconProps) {
  const { width = DEFAULT_SIZE, height = DEFAULT_SIZE, ...rest } = p
  return {
    width,
    height,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: STROKE_WIDTH,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
    ...rest,
  }
}

/** Use-case ellipse. */
export const UseCaseIcon = (p: IconProps) => (
  <svg {...umlIcon(p)}>
    <ellipse cx="12" cy="12" rx="9" ry="6.25" />
  </svg>
)

/** System boundary — container with a name tab. */
export const BoundaryIcon = (p: IconProps) => (
  <svg {...umlIcon(p)}>
    <rect x="3.25" y="6" width="17.5" height="13" rx="2" />
    <path d="M3.25 10.25h6.75V6" />
  </svg>
)

/** Class diagram box with name + member compartments. */
export const ClassIcon = (p: IconProps) => (
  <svg {...umlIcon(p)}>
    <rect x="4.75" y="4" width="14.5" height="16" rx="1.75" />
    <path d="M4.75 9.5h14.5" />
    <path d="M4.75 14.25h14.5" />
  </svg>
)

// ---- Zoom / history -------------------------------------------------------

export const PlusIcon = make(Plus)
export const MinusIcon = make(Minus)
/** Curved undo. */
export const UndoIcon = make(Undo2)
/** Curved redo. */
export const RedoIcon = make(Redo2)

// ---- Chrome / actions -----------------------------------------------------

export const TrashIcon = make(Trash2)
/** Export — up-and-out tray. */
export const ExportIcon = make(Upload)
/** Import — down-into tray. */
export const ImportIcon = make(Download)
/** Stacked documents — diagram library. */
export const FilesIcon = make(Files)
/** Refined sparkle for AI. */
export const SparklesIcon = make(Sparkles)
/** Menu / hamburger. */
export const MenuIcon = make(Menu)
/** Close / X. */
export const CloseIcon = make(X)
/** Share — connected nodes. */
export const ShareIcon = make(Share2)
/** Check mark — success / selected. */
export const CheckIcon = make(Check)
/** Settings — spoked gear. */
export const SettingsIcon = make(Settings)
/** Eraser — clear content. */
export const EraserIcon = make(Eraser)
/** Chevron pointing down — disclosure. */
export const ChevronDownIcon = make(ChevronDown)
/** Document with folded corner — PDF / file export. */
export const DocumentIcon = make(FileText)
/** Angle brackets — JSON / code export. */
export const CodeIcon = make(Code)

// ---- Text alignment (selection panel) -------------------------------------

export const AlignLeftIcon = make(AlignLeft)
export const AlignCenterIcon = make(AlignCenter)
export const AlignRightIcon = make(AlignRight)
export const AlignTopIcon = make(AlignStartHorizontal)
export const AlignMiddleIcon = make(AlignCenterHorizontal)
export const AlignBottomIcon = make(AlignEndHorizontal)
