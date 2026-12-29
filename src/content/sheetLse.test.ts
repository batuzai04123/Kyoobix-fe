import { beforeAll, describe, expect, it } from 'vitest'
import madeFrom from '../../build/pdf.json'
import { applyLse, buildLseTables, lseDistance, lseFromKey, lsePositions, meets, readOrientation, type LseState, type LseTables } from '../cube/lse'
import { parseAlg } from '../cube/moves'
import { loadPuzzle, type Puzzle } from '../cube/puzzle'
import { SHEET_ORIENT, SHEET_SIDES, SHEET_SLICE, sheetState } from './sheetLse'

let puzzle: Puzzle
let t: LseTables
beforeAll(async () => {
  puzzle = await loadPuzzle()
  t = buildLseTables(puzzle.codeMove)
})

const bad = (s: LseState) => {
  const o = readOrientation(s)
  return [...o.badTop, ...o.badBottom].join(' ')
}
/** Places of the yellow-red and the yellow-orange edge. */
const sides = (s: LseState) => `${s.edges[3] >> 1} ${s.edges[1] >> 1}`
const slice = (s: LseState) => [s.center, ...[0, 2, 4, 5].map((i) => s.edges[i] >> 1)].join(' ')
const unique = (list: string[]) => new Set(list).size === list.length

describe('last six edges on the printed sheet', () => {
  it('every algorithm does its part', () => {
    for (const [goal, algs] of [['4a', SHEET_ORIENT], ['4b', SHEET_SIDES], ['4c', SHEET_SLICE]] as const)
      for (const alg of algs) {
        const s = sheetState(puzzle, alg)
        expect(meets(goal, applyLse(t, s, parseAlg(alg))), alg).toBe(true)
        expect(lseDistance(t, goal, s), alg).toBe(parseAlg(alg).length)
      }
  })

  it('bad edges: all 31 patterns, each ending with an arrow', () => {
    const drawn = SHEET_ORIENT.map((alg) => sheetState(puzzle, alg))
    const turned = drawn.map((s) => new Set(['', 'U', 'U2', "U'"].map((u) => bad(applyLse(t, s, parseAlg(u))))))
    const all = turned.flatMap((x) => [...x])
    expect(unique(all)).toBe(true)
    expect(all.length).toBe(2 ** 5 - 1)
    SHEET_ORIENT.forEach((alg, i) => {
      const o = readOrientation(applyLse(t, drawn[i], parseAlg(alg).slice(0, -3)))
      expect([o.badTop.length, o.badBottom.length], alg).toEqual([3, 1])
    })
  })

  it('left and right edges: all 29 positions, 8 of them after M2', () => {
    const drawn = SHEET_SIDES.map((alg) => sides(sheetState(puzzle, alg)))
    expect(unique(drawn)).toBe(true)
    const others = new Set<string>()
    for (const s of [...lsePositions(t, '4a', '4b')].map(lseFromKey).filter((x) => x.turn === 0 && !drawn.includes(sides(x)))) {
      others.add(sides(s))
      const places = sides(s).split(' ').map(Number)
      expect(places.filter((p) => p === 0 || p === 2).length, sides(s)).toBe(1)
      expect(places.filter((p) => p === 1 || p === 3).length, sides(s)).toBe(1)
      expect(drawn).toContain(sides(applyLse(t, s, ['M2'])))
    }
    expect([drawn.length, others.size]).toEqual([21, 8])
  })

  it('middle slice: all 23 positions, 12 of them after M2', () => {
    const drawn = SHEET_SLICE.map((alg) => slice(sheetState(puzzle, alg)))
    expect(unique(drawn)).toBe(true)
    const others = new Set<string>()
    for (const s of [...lsePositions(t, '4b', '4c')].map(lseFromKey).filter((x) => x.turn === 0 && !drawn.includes(slice(x)))) {
      others.add(slice(s))
      expect(s.center).toBe(5)
      const after = applyLse(t, s, ['M2'])
      expect(meets('4c', after) || drawn.includes(slice(after)), slice(s)).toBe(true)
    }
    expect([drawn.length, others.size]).toEqual([11, 12])
  })

  it('the PDF was made from this version of the sheet (if not: npm run pdf)', async () => {
    const files = import.meta.glob<string>('/src/**/*.{ts,tsx,css}', { query: '?raw', import: 'default' })
    for (const [file, hash] of Object.entries(madeFrom)) {
      const text = (await files[`/${file}`]()).replace(/\r\n/g, '\n')
      const now = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
      expect([...now].map((b) => b.toString(16).padStart(2, '0')).join(''), file).toBe(hash)
    }
  })
})
