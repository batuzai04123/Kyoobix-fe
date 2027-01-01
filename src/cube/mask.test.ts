import { describe, expect, it } from 'vitest'
import { blockMask, fbMask, memoryMask, type PieceMask } from './mask'

/** The look of every piece of one kind, in the order cubing.js keeps them. */
const looks = (mask: PieceMask, orbit: 'EDGES' | 'CORNERS' | 'CENTERS') =>
  mask.orbits[orbit].pieces.map((p) => {
    const [f] = p.facelets
    return typeof f === 'string' ? f : f.mask
  })
const count = (list: string[], look: string) => list.filter((x) => x === look).length

describe('the cube while a block is turned from memory', () => {
  it('shows no edge and no corner', () => {
    const mask = memoryMask(false)
    expect(count(looks(mask, 'EDGES'), 'ignored')).toBe(12)
    expect(count(looks(mask, 'CORNERS'), 'ignored')).toBe(8)
  })

  it('leaves no floating sticker of a hidden piece behind the cube', () => {
    for (const orbit of ['EDGES', 'CORNERS'] as const) {
      for (const piece of memoryMask(false).orbits[orbit].pieces) {
        expect(piece.facelets.every((f) => typeof f !== 'string' && f.hintMask === 'invisible')).toBe(true)
      }
    }
  })

  it('keeps the centres, the red one in full colour', () => {
    const centres = looks(memoryMask(false), 'CENTERS')
    expect(count(centres, 'regular')).toBe(1)
    expect(count(centres, 'dim')).toBe(5)
    // The same centre that is bright while the block is in sight.
    expect(centres.indexOf('regular')).toBe(looks(fbMask('block'), 'CENTERS').indexOf('regular'))
  })

  it('can show the Second Block, and still none of the First Block', () => {
    const mask = memoryMask(true)
    const second = blockMask('sb', 'block')
    const first = fbMask('block')
    for (const orbit of ['EDGES', 'CORNERS'] as const) {
      const shown = looks(mask, orbit)
      expect(shown.map((x) => x === 'regular')).toEqual(looks(second, orbit).map((x) => x === 'regular'))
      looks(first, orbit).forEach((look, i) => {
        if (look === 'regular') expect(shown[i]).toBe('ignored')
      })
    }
    expect(count(looks(mask, 'EDGES'), 'regular')).toBe(3)
    expect(count(looks(mask, 'CORNERS'), 'regular')).toBe(2)
    expect(count(looks(mask, 'CENTERS'), 'regular')).toBe(2)
  })
})
