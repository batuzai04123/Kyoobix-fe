import { beforeAll, describe, expect, it } from 'vitest'
import { gallerySetup } from '../components/CaseGallery'
import { buildLseTables, lseDistance, lseFromCube, lsePositions, meets, readOrientation, type LseState, type LseTables } from '../cube/lse'
import { parseAlg } from '../cube/moves'
import { loadPuzzle, type Puzzle } from '../cube/puzzle'
import type { DemoDef } from './demos'
import * as d from './demosLse'

let puzzle: Puzzle
let t: LseTables
beforeAll(async () => {
  puzzle = await loadPuzzle()
  t = buildLseTables(puzzle.codeMove)
})
const DRILL_ROUNDS = 4
const PLACE = ['UF', 'UR', 'UB', 'UL', 'DF', 'DR', 'DB']
const at = (scramble: string | string[], moves: string[] = []) => lseFromCube(puzzle.cube(scramble, moves)) as LseState
const places = (s: LseState) =>
  Object.fromEntries(['UF', 'UR', 'UB', 'UL', 'DF', 'DB'].map((id, i) => [id, PLACE[s.edges[i] >> 1]]))
const bad = (s: LseState) => {
  const o = readOrientation(s)
  return [...o.badTop, ...o.badBottom].map((p) => PLACE[p]).join(' ')
}
const upTo = (x: DemoDef, n: number) => x.steps.slice(0, n).flatMap((s) => parseAlg(s.alg))

describe('last six edges demos', () => {
  it('worked solve', () => {
    const x = d.LSE_SOLVE
    const s = (n: number) => at(x.scramble, upTo(x, n))
    expect(upTo(x, 6).length).toBe(12)
    expect(bad(s(0))).toBe('UF UB UL DB')
    expect(bad(s(1))).toBe('UR UB UL DB')
    expect(meets('4a', s(2))).toBe(true)
    expect(places(s(2))).toMatchObject({ UL: 'DB', UR: 'UL' })
    expect(places(s(3))).toMatchObject({ UL: 'DB', UR: 'UF' })
    const afterM = at(x.scramble, [...upTo(x, 3), 'M'])
    expect(places(afterM)).toMatchObject({ UR: 'DF', UL: 'UB' })
    expect(places(s(4))).toMatchObject({ UR: 'UF', UL: 'UB' })
    expect(meets('4b', s(4))).toBe(true)
    expect(s(5).turn).toBe(2)
    expect(places(s(5))).toEqual({ UF: 'UF', UR: 'UL', UB: 'UB', UL: 'UR', DF: 'DB', DB: 'DF' })
    expect(meets('4c', s(6))).toBe(true)
  })

  it('orienting and placing at once', () => {
    const x = d.EOLR
    const s = (n: number) => at(x.scramble, upTo(x, n))
    expect(bad(s(0))).toBe('UF UR UL DF')
    expect(meets('4a', at(x.scramble, parseAlg("M' U M'")))).toBe(true)
    expect(meets('4a', s(1))).toBe(true)
    expect(new Set([places(s(1)).UL, places(s(1)).UR])).toEqual(new Set(['DF', 'DB']))
    expect(meets('4b', s(2))).toBe(true)
    expect(meets('4c', s(3))).toBe(true)
    expect(upTo(x, 3).length).toBe(11)
  })

  it('orientation cases are shortest, end in the arrow, and look as described', () => {
    const looks = d.ORIENT_CASES.map((c) => {
      const alg = parseAlg(c.alg)
      const setup = gallerySetup(c)
      expect(lseDistance(t, '4a', at(setup)), c.alg).toBe(alg.length)
      expect(meets('4a', at(setup, alg))).toBe(true)
      const arrow = readOrientation(at(setup, alg.slice(0, -3)))
      expect([arrow.badTop.length, arrow.badBottom.length], c.alg).toEqual([3, 1])
      return bad(at(setup))
    })
    expect(looks).toEqual([
      'UF UR UL DF', 'UR UB UL DB', 'UB DF', 'UF UB', 'UF DB', 'UB UL', 'DF DB', 'UR UB DF DB', 'UR UL DF DB', 'UF UR UB UL', 'UF UR UB UL DF DB',
    ])
    expect(d.BAD_EXAMPLES.length).toBe(5)
  })

  it('what the lessons say about arrows and drills', () => {
    for (const alg of ["M' U M'", "M U M'"]) {
      const setup = gallerySetup({ look: '', alg })
      expect(meets('4a', at(setup, parseAlg(alg.replace('U', "U'"))))).toBe(true)
    }
    // A quarter turn between two slices leaves an arrow; a half turn does not.
    const o = readOrientation(at("M U M'"))
    expect([o.badTop.length, o.badBottom.length]).toEqual([3, 1])
    expect(meets('4a', at("M U2 M'"))).toBe(true)
    const order = (alg: string) => {
      const one = parseAlg(alg)
      let all = one
      for (let n = 1; n < 100; n++, all = [...all, ...one]) if (meets('4c', at(all))) return n
      return null
    }
    expect(order("M' U M' U")).toBe(DRILL_ROUNDS)
    expect(order("M U2 M' U2")).toBe(3)
  })

  it('left-and-right cases are shortest and look as described', () => {
    const looks = d.SIDE_CASES.map((c) => {
      const setup = gallerySetup(c)
      expect(meets('4a', at(setup)), c.alg).toBe(true)
      expect(lseDistance(t, '4b', at(setup)), c.alg).toBe(parseAlg(c.alg).length)
      expect(meets('4b', at(setup, parseAlg(c.alg)))).toBe(true)
      const p = places(at(setup))
      return `${p.UL} ${p.UR} ${at(setup).turn}`
    })
    expect(looks).toEqual([
      'DB DF 0', 'UB UF 0', 'UL DF 0', 'UL DB 0', 'UR DB 0', 'UR DF 0', 'DF UL 0', 'DB UL 0', 'UR UL 0',
    ])
  })

  it('last-four cases solve the cube and look as described', () => {
    const looks = d.LAST_FOUR_CASES.map((c) => {
      const s = at(gallerySetup(c))
      expect(meets('4b', s), c.alg).toBe(true)
      expect(meets('4c', at(gallerySetup(c), parseAlg(c.alg)))).toBe(true)
      expect(lseDistance(t, '4c', s), c.alg).toBe(parseAlg(c.alg).length)
      const p = places(s)
      return `${s.turn} ${['yellow', '', '', '', '', 'white'][s.center]} ${p.UF} ${p.UB} ${p.DF} ${p.DB}`
    })
    // top turn, centre on top, then where the front, back, bottom-front and bottom-back edges are
    expect(looks).toEqual([
      '0 white DB DF UB UF',
      '2 yellow UF UB DB DF',
      '0 yellow DB UF DF UB',
      '0 white UF DB UB DF',
      '0 white UB UF DB DF',
      '0 yellow DF DB UF UB',
      '0 white UF UB DF DB',
    ])
    expect(lsePositions(t, '4b', '4c').length + 1).toBe(96)
  })
})
