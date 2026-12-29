import { beforeAll, describe, expect, it } from 'vitest'
import { applyLse, buildLseTables, lseDistance, lseFromKey, readOrientation, type LseState, type LseTables } from '../cube/lse'
import { parseAlg } from '../cube/moves'
import { loadPuzzle } from '../cube/puzzle'
import { ALL_SIX, ARROWS, TO_ARROW, type BadPattern } from './badEdges'

const PLACE = ['UF', 'UR', 'UB', 'UL', 'DF', 'DR', 'DB']
let t: LseTables
/** One position for each pattern of bad edges with yellow or white on top. */
const sample = new Map<string, LseState>()
const name = (bad: readonly string[]) => [...bad].sort().join(' ')
const bad = (s: LseState) => {
  const o = readOrientation(s)
  expect(o.centersReady).toBe(true)
  return name([...o.badTop, ...o.badBottom].map((p) => PLACE[p]))
}
const after = (s: LseState, alg: string) => applyLse(t, s, parseAlg(alg))
const from = (p: BadPattern) => sample.get(name(p.bad)) as LseState
const turned = (s: LseState) => ['', 'U', 'U2', "U'"].map((u) => bad(after(s, u)))
const arrows = ARROWS.map((a) => name(a.bad))

beforeAll(async () => {
  t = buildLseTables((await loadPuzzle()).codeMove)
  for (const key of t.all) {
    const s = lseFromKey(key)
    if (s.center !== 0 && s.center !== 5) continue
    const n = bad(s)
    if (!sample.has(n)) sample.set(n, s)
    if (sample.size === 32) break
  }
})

describe('the map of bad edges', () => {
  it('has every pattern once', () => {
    const all = [...ARROWS, ...TO_ARROW.flatMap((g) => g.cases), ALL_SIX].flatMap((p) => [...new Set(turned(from(p)))])
    expect(new Set(all).size).toBe(all.length)
    expect(all.length).toBe(2 ** 5 - 1)
    // The pictures leave out the edge that the reader cannot see, and they are still all different.
    expect(new Set(all.map((n) => n.replace('DB', '').trim())).size).toBe(all.length)
  })

  it('leads from each picture to an arrow', () => {
    for (const { setup, cases } of TO_ARROW)
      for (const c of cases) expect(turned(after(from(c), setup)).some((n) => arrows.includes(n)), c.look).toBe(true)
    expect(turned(after(from(ALL_SIX), ALL_SIX.setup))).toContain(name(TO_ARROW[0].cases[0].bad))
  })

  it('gives whole solutions that follow the map and are the shortest', () => {
    const ends = ARROWS.map((a) => a.alg)
    for (const [setup, c] of [...TO_ARROW.flatMap((g) => g.cases.map((c) => [g.setup, c] as const)), ...ARROWS.map((a) => ['', a] as const), [ALL_SIX.setup, ALL_SIX] as const]) {
      expect(c.alg.startsWith(setup), c.look).toBe(true)
      expect(ends.some((e) => c.alg.endsWith(e)), c.look).toBe(true)
      expect(lseDistance(t, '4a', after(from(c), c.alg)), c.look).toBe(0)
      expect(lseDistance(t, '4a', from(c)), c.look).toBe(parseAlg(c.alg).length)
      expect(arrows, c.look).toContain(bad(after(from(c), parseAlg(c.alg).slice(0, -3).join(' '))))
    }
  })
})
