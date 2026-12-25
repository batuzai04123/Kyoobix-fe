import { beforeAll, describe, expect, it } from 'vitest'
import {
  LSE_POSITIONS,
  buildLseTables,
  lseDistance,
  lseFromCube,
  lseFromKey,
  lsePositions,
  lseRoute,
  lseScramble,
  meets,
  randomLse,
  readOrientation,
  solveLse,
  type LseState,
  type LseTables,
} from './lse'
import { loadPuzzle, type Puzzle } from './puzzle'
import { readProgress } from './whole'

let puzzle: Puzzle
let t: LseTables
beforeAll(async () => {
  puzzle = await loadPuzzle()
  t = buildLseTables(puzzle.codeMove)
})
const at = (scramble: string[], moves: string[] = []) => lseFromCube(puzzle.cube(scramble, moves)) as LseState

describe('last six edges', () => {
  it('visits every position', () => {
    expect(t.all.length).toBe(LSE_POSITIONS)
    expect(t.histogram['4c'].reduce((a, b) => a + b)).toBe(LSE_POSITIONS)
    expect(t.histogram['4c'][0]).toBe(1)
  })

  it('reads positions from the real cube and solves them on it', () => {
    for (let i = 0; i < 25; i++) {
      const s = randomLse(t, null, '4c')
      const scramble = lseScramble(t, s)
      expect(at(scramble)).toEqual(s)
      const best = solveLse(t, '4c', s)
      expect(best[0].length).toBe(lseDistance(t, '4c', s))
      expect(readProgress(puzzle.cube(scramble, best[0]), puzzle.frames).solved).toBe(true)
      const route = lseRoute(t, s)
      let done: string[] = []
      for (const part of route) {
        done = [...done, ...part.moves]
        expect(meets(part.goal, at(scramble, done))).toBe(true)
      }
      expect(readProgress(puzzle.cube(scramble, done), puzzle.frames).solved).toBe(true)
    }
  })

  it('is not read when a block or the corners are unfinished', () => {
    expect(lseFromCube(puzzle.cube(['R']))).toBeNull()
    expect(lseFromCube(puzzle.cube(['L']))).toBeNull()
    expect(lseFromCube(puzzle.cube("R U R' U R U2 R'"))).toBeNull()
  })

  it('says what the lessons say about orientation', () => {
    // The arrow is three or four moves away; everything else is further.
    const byCount = new Map<string, Set<number>>()
    for (const k of t.all) {
      const s = lseFromKey(k)
      const o = readOrientation(s)
      if (!o.centersReady) continue
      const name = `${o.badTop.length}/${o.badBottom.length}`
      if (!byCount.has(name)) byCount.set(name, new Set())
      byCount.get(name)!.add(lseDistance(t, '4a', s))
    }
    const seen = Object.fromEntries([...byCount].map(([k, v]) => [k, [...v].sort((a, b) => a - b)]))
    expect(seen).toEqual({
      '0/0': [0],
      '0/2': [7],
      '1/1': [7, 8],
      '2/0': [7, 8],
      '2/2': [5, 7, 8],
      '3/1': [3, 4],
      '4/0': [7],
      '4/2': [11],
    })
    expect(lsePositions(t, '4b', '4c').length).toBe(95)
  })
})
