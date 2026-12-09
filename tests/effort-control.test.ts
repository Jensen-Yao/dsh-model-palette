import { describe, expect, it } from 'vitest'
import { effortGlyphScale } from '../src/client/effort-control.tsx'
import { en, zh } from '../src/client/locales.ts'

describe('effort glyph scale', () => {
  it('assigns distinct ascending fills on a 3-stop ladder without colliding medium and high', () => {
    const active = ['low', 'medium', 'high']
    expect(effortGlyphScale('', active)).toEqual({ kind: 'default' })
    expect(effortGlyphScale('off', active)).toEqual({ kind: 'bars', filled: 0, total: 3 })
    expect(effortGlyphScale('low', active)).toEqual({ kind: 'bars', filled: 1, total: 3 })
    expect(effortGlyphScale('medium', active)).toEqual({ kind: 'bars', filled: 2, total: 3 })
    expect(effortGlyphScale('high', active)).toEqual({ kind: 'bars', filled: 3, total: 3 })
  })

  it('scales monotonically across 5- and 6-stop ladders', () => {
    const five = ['low', 'medium', 'high', 'xhigh', 'max']
    expect(five.map(level => {
      const scale = effortGlyphScale(level, five)
      return scale.kind === 'bars' ? scale.filled : -1
    })).toEqual([1, 2, 3, 4, 5])
  })
})

describe('locale dictionaries', () => {
  it('keep Chinese and English keys strictly aligned', () => {
    expect(Object.keys(zh).sort()).toEqual(Object.keys(en).sort())
  })
})
