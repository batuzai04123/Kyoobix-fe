import { describe, expect, it } from 'vitest'
import { STICKERS } from '../cube/isoView'
import { CMLL_CASES, PLACE_ALGS, TWIST_ALGS } from './cmll'
import { METHODS } from './methods'

describe('the methods that are compared', () => {
  it('draws 27 stickers, each on its own piece', () => {
    expect(new Set(STICKERS.map((s) => s.side + s.piece)).size).toBe(27)
    // The corner nearest to the reader has three stickers here, an edge has two, and a centre has one.
    const count = (piece: string) => STICKERS.filter((s) => s.piece === piece).length
    expect([count('UFR'), count('UF'), count('FR'), count('F')]).toEqual([3, 2, 2, 1])
  })

  it('shows more of the cube after each step, and a solved cube at the end', () => {
    for (const m of METHODS) {
      const done = m.steps.map((s) => STICKERS.filter(s.done))
      for (let i = 1; i < done.length; i++) {
        expect(done[i].length, `${m.name}: ${m.steps[i].name}`).toBeGreaterThan(done[i - 1].length)
        expect(done[i - 1].every((s) => done[i].includes(s)), `${m.name}: ${m.steps[i].name}`).toBe(true)
      }
      expect(done[done.length - 1].length, m.name).toBe(27)
    }
  })

  it('says the same number of algorithms for Roux as the lessons have', () => {
    const roux = METHODS.find((m) => m.id === 'roux')!
    expect(roux.algorithms).toBe(`${CMLL_CASES.length}. You can start with ${TWIST_ALGS.length + PLACE_ALGS.length}.`)
  })
})
