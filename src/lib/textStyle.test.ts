import { describe, it, expect } from 'vitest'
import {
  clampFontSize,
  DEFAULT_TEXT_STYLE,
  resolveTextStyle,
  textAlignClass,
  verticalAlignItems,
} from './textStyle'

describe('resolveTextStyle', () => {
  it('returns center/middle defaults for empty data', () => {
    expect(resolveTextStyle(undefined)).toEqual(DEFAULT_TEXT_STYLE)
    expect(resolveTextStyle({})).toEqual(DEFAULT_TEXT_STYLE)
  })

  it('preserves valid overrides', () => {
    expect(
      resolveTextStyle({ textAlign: 'left', verticalAlign: 'top', fontSize: 22 }),
    ).toEqual({ textAlign: 'left', verticalAlign: 'top', fontSize: 22 })
  })

  it('ignores invalid values', () => {
    expect(
      resolveTextStyle({ textAlign: 'justify', verticalAlign: 'center', fontSize: 'big' }),
    ).toEqual(DEFAULT_TEXT_STYLE)
  })
})

describe('clampFontSize', () => {
  it('clamps to 12–48', () => {
    expect(clampFontSize(4)).toBe(12)
    expect(clampFontSize(100)).toBe(48)
    expect(clampFontSize(18)).toBe(18)
  })
})

describe('layout helpers', () => {
  it('maps alignment to tailwind classes', () => {
    expect(textAlignClass('left')).toBe('text-left')
    expect(textAlignClass('center')).toBe('text-center')
    expect(verticalAlignItems('top')).toBe('items-start')
    expect(verticalAlignItems('middle')).toBe('items-center')
    expect(verticalAlignItems('bottom')).toBe('items-end')
  })
})
