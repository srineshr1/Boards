import type { TextAlign, TextStyle, VerticalAlign } from '../types'

export const DEFAULT_TEXT_STYLE: TextStyle = {
  textAlign: 'center',
  verticalAlign: 'middle',
  fontSize: 16,
}

export const FONT_SIZE_MIN = 12
export const FONT_SIZE_MAX = 48
export const FONT_SIZE_STEP = 2

/** Fill missing style fields so legacy nodes still render as centered. */
export function resolveTextStyle(
  data: Partial<TextStyle> | Record<string, unknown> | null | undefined,
): TextStyle {
  const d = (data ?? {}) as Partial<TextStyle>
  return {
    textAlign: isTextAlign(d.textAlign) ? d.textAlign : DEFAULT_TEXT_STYLE.textAlign,
    verticalAlign: isVerticalAlign(d.verticalAlign)
      ? d.verticalAlign
      : DEFAULT_TEXT_STYLE.verticalAlign,
    fontSize:
      typeof d.fontSize === 'number' && Number.isFinite(d.fontSize)
        ? clampFontSize(d.fontSize)
        : DEFAULT_TEXT_STYLE.fontSize,
  }
}

export function clampFontSize(n: number): number {
  return Math.min(FONT_SIZE_MAX, Math.max(FONT_SIZE_MIN, Math.round(n)))
}

function isTextAlign(v: unknown): v is TextAlign {
  return v === 'left' || v === 'center' || v === 'right'
}

function isVerticalAlign(v: unknown): v is VerticalAlign {
  return v === 'top' || v === 'middle' || v === 'bottom'
}

/** Flex items alignment for vertical text placement inside a node. */
export function verticalAlignItems(v: VerticalAlign): string {
  switch (v) {
    case 'top':
      return 'items-start'
    case 'bottom':
      return 'items-end'
    case 'middle':
    default:
      return 'items-center'
  }
}

/** Horizontal flex justify for the content column. */
export function textAlignJustify(a: TextAlign): string {
  switch (a) {
    case 'left':
      return 'justify-start'
    case 'right':
      return 'justify-end'
    case 'center':
    default:
      return 'justify-center'
  }
}

export function textAlignClass(a: TextAlign): string {
  switch (a) {
    case 'left':
      return 'text-left'
    case 'right':
      return 'text-right'
    case 'center':
    default:
      return 'text-center'
  }
}
