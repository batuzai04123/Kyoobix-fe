/**
 * Last Six Edges.
 *
 * With both blocks and the top corners done, M and U turns can reach only
 * 184,320 positions: six edges, four places for the middle slice's centres,
 * and four ways the top corners can be turned. All of them are visited once
 * per goal, so "how far" and "every shortest way" are exact lookups for each
 * of the three parts of the step:
 *
 *   4a  every edge faces the right way
 *   4b  the top-left and top-right edges are home as well
 *   4c  everything is solved
 */

import type { CodeMove } from './block'
import type { CubeState } from './whole'
import { ergonomicCost } from './blockSolver'
import { invertAlg } from './moves'

/** Homes (and possible places) of the six edges: UF UR UB UL DF DB. */
const PLACES = [0, 1, 2, 3, 4, 6]
const PLACE_INDEX = new Map(PLACES.map((p, i) => [p, i]))
const UR = 1
const UL = 3
export const LSE_MOVES = ['U', 'U2', "U'", 'M', 'M2', "M'"] as const
export type LseMove = (typeof LSE_MOVES)[number]

const FACT = [120, 24, 6, 2, 1, 1]
const SIZE = 720 * 64 * 6 * 4
export const LSE_POSITIONS = 184320
const UNSEEN = 255

export interface LseState {
  /** Code of each of the six edges, in PLACES order. */
  edges: number[]
  /** Face index the yellow centre is on. */
  center: number
  /** Which top place (0..3) the front-right corner is in. */
  turn: number
}

export type LseGoal = '4a' | '4b' | '4c'
export const LSE_GOALS: LseGoal[] = ['4a', '4b', '4c']

function encode(s: LseState): number {
  let rank = 0
  let flips = 0
  const places = s.edges.map((c) => PLACE_INDEX.get(c >> 1) as number)
  for (let i = 0; i < 6; i++) {
    let smaller = 0
    for (let j = i + 1; j < 6; j++) if (places[j] < places[i]) smaller++
    rank += smaller * FACT[i]
    flips |= (s.edges[i] & 1) << i
  }
  return ((rank * 64 + flips) * 6 + s.center) * 4 + s.turn
}

function decode(key: number): LseState {
  const turn = key % 4
  key = (key - turn) / 4
  const center = key % 6
  key = (key - center) / 6
  const flips = key % 64
  let rank = (key - flips) / 64
  const left = [0, 1, 2, 3, 4, 5]
  const edges: number[] = []
  for (let i = 0; i < 6; i++) {
    const d = Math.floor(rank / FACT[i])
    rank %= FACT[i]
    edges.push(PLACES[left.splice(d, 1)[0]] * 2 + ((flips >> i) & 1))
  }
  return { edges, center, turn }
}

/** Null when a block or the corners are not done. */
export function lseFromCube(c: CubeState): LseState | null {
  const edges = PLACES.map((h) => c.edges[h])
  if (edges.some((code) => !PLACE_INDEX.has(code >> 1))) return null
  if (c.centers[1] !== 1 || c.centers[3] !== 3) return null
  for (const h of [5, 7, 8, 9, 10, 11]) if (c.edges[h] !== h * 2) return null
  for (const h of [4, 5, 6, 7]) if (c.corners[h] !== h * 3) return null
  const turn = Math.floor(c.corners[0] / 3)
  for (let h = 0; h < 4; h++) if (c.corners[h] % 3 !== 0) return null
  // Corners in order round the top, so their places must step together.
  const step = [0, 1, 2, 3].map((h) => (Math.floor(c.corners[h] / 3) - h + 4) % 4)
  if (turn > 3 || step.some((x) => x !== turn)) return null
  return { edges, center: c.centers[0], turn }
}

/** An edge is "good" when its yellow or white sticker faces up or down. */
export function edgeIsGood(code: number): boolean {
  return (code & 1) === 0
}

export interface Orientation {
  /** Yellow or white centre is on top (otherwise one M turn is needed). */
  centersReady: boolean
  /** Places holding a badly turned edge. */
  badTop: number[]
  badBottom: number[]
}

export function readOrientation(s: LseState): Orientation {
  const bad = s.edges.filter((c) => !edgeIsGood(c)).map((c) => c >> 1)
  return {
    centersReady: s.center === 0 || s.center === 5,
    badTop: bad.filter((p) => p < 4).sort(),
    badBottom: bad.filter((p) => p >= 4).sort(),
  }
}

export interface LseTables {
  moves: CodeMove[]
  dist: Record<LseGoal, Uint8Array>
  /** Every position that can occur, in no particular order. */
  all: Int32Array
  /** histogram[goal][d] over all positions. */
  histogram: Record<LseGoal, number[]>
  /** Filled on demand by lsePositions. */
  lists: Map<string, Int32Array>
}

function applyMove(m: CodeMove, s: LseState): LseState {
  return {
    edges: s.edges.map((c) => m.edge[c]),
    center: m.center[s.center],
    turn: Math.floor(m.corner[s.turn * 3] / 3),
  }
}

export function meets(goal: LseGoal, s: LseState): boolean {
  const o = readOrientation(s)
  if (!o.centersReady || o.badTop.length + o.badBottom.length > 0) return false
  if (goal === '4a') return true
  const placeAfterTurn = (home: number) => (home + s.turn) % 4
  if (s.edges[UR] >> 1 !== placeAfterTurn(UR) || s.edges[UL] >> 1 !== placeAfterTurn(UL)) return false
  if (goal === '4b') return true
  return s.turn === 0 && s.center === 0 && s.edges.every((c, i) => c >> 1 === PLACES[i])
}

export function buildLseTables(codeMove: (m: string) => CodeMove): LseTables {
  const moves = LSE_MOVES.map(codeMove)
  const start = encode({ edges: PLACES.map((p) => p * 2), center: 0, turn: 0 })
  const reach: number[] = [start]
  const seen = new Uint8Array(SIZE)
  seen[start] = 1
  const index = new Int32Array(SIZE).fill(-1)
  index[start] = 0
  const links: Int32Array[] = LSE_MOVES.map(() => new Int32Array(LSE_POSITIONS))
  const met = { '4a': [] as number[], '4b': [] as number[], '4c': [] as number[] }
  for (let i = 0; i < reach.length; i++) {
    const s = decode(reach[i])
    for (const goal of LSE_GOALS) {
      if (!meets(goal, s)) break // each goal includes the one before it
      met[goal].push(i)
    }
    for (let m = 0; m < moves.length; m++) {
      const k = encode(applyMove(moves[m], s))
      if (!seen[k]) {
        seen[k] = 1
        index[k] = reach.length
        reach.push(k)
      }
      links[m][i] = index[k]
    }
  }
  if (reach.length !== LSE_POSITIONS) throw new Error(`expected ${LSE_POSITIONS} positions, reached ${reach.length}`)

  const dist = {} as Record<LseGoal, Uint8Array>
  const histogram = {} as Record<LseGoal, number[]>
  for (const goal of LSE_GOALS) {
    const byIndex = new Uint8Array(LSE_POSITIONS).fill(UNSEEN)
    let frontier = met[goal]
    for (const i of frontier) byIndex[i] = 0
    histogram[goal] = []
    for (let d = 0; frontier.length > 0; d++) {
      histogram[goal].push(frontier.length)
      const after: number[] = []
      for (const i of frontier)
        for (const link of links) {
          if (byIndex[link[i]] === UNSEEN) {
            byIndex[link[i]] = d + 1
            after.push(link[i])
          }
        }
      frontier = after
    }
    const byKey = new Uint8Array(SIZE).fill(UNSEEN)
    for (let i = 0; i < reach.length; i++) byKey[reach[i]] = byIndex[i]
    dist[goal] = byKey
  }
  return { moves, dist, all: Int32Array.from(reach), histogram, lists: new Map() }
}

export function lseDistance(t: LseTables, goal: LseGoal, s: LseState): number {
  return t.dist[goal][encode(s)]
}

export function applyLse(t: LseTables, s: LseState, moves: readonly string[]): LseState {
  return moves.reduce((state, m) => applyMove(t.moves[LSE_MOVES.indexOf(m as LseMove)], state), s)
}

/** Shortest ways to reach a goal, easiest to turn first. */
export function solveLse(t: LseTables, goal: LseGoal, from: LseState, extra = 0, limit = 6): string[][] {
  const found: string[][] = []
  const path: string[] = []
  const walk = (s: LseState, left: number) => {
    if (found.length >= 400) return
    if (left === 0) {
      if (lseDistance(t, goal, s) === 0) found.push([...path])
      return
    }
    for (let m = 0; m < LSE_MOVES.length; m++) {
      if (path.length && path[path.length - 1][0] === LSE_MOVES[m][0]) continue
      const next = applyMove(t.moves[m], s)
      const d = lseDistance(t, goal, next)
      if (d > left - 1 || (d === 0 && left > 1)) continue
      path.push(LSE_MOVES[m])
      walk(next, left - 1)
      path.pop()
    }
  }
  const best = lseDistance(t, goal, from)
  if (best === 0) return []
  walk(from, best + extra)
  return found.sort((a, b) => ergonomicCost(a) - ergonomicCost(b)).slice(0, limit)
}

/** The step the way the lessons teach it: 4a, then 4b, then 4c. */
export function lseRoute(t: LseTables, from: LseState): { goal: LseGoal; moves: string[] }[] {
  let best: { goal: LseGoal; moves: string[] }[] | null = null
  let bestLength = Infinity
  const size = (r: string[][]) => (r.length ? r : [[]])
  for (const a of size(solveLse(t, '4a', from, 0, 12))) {
    const s1 = applyLse(t, from, a)
    for (const b of size(solveLse(t, '4b', s1, 0, 12))) {
      const s2 = applyLse(t, s1, b)
      const c = solveLse(t, '4c', s2, 0, 1)[0] ?? []
      const length = a.length + b.length + c.length
      if (length < bestLength) {
        bestLength = length
        best = [
          { goal: '4a', moves: a },
          { goal: '4b', moves: b },
          { goal: '4c', moves: c },
        ]
      }
    }
  }
  return best ?? []
}

/** Every position that already meets one goal (null: any position) but not the next. */
export function lsePositions(t: LseTables, done: LseGoal | null, goal: LseGoal): Int32Array {
  const name = `${done}>${goal}`
  let list = t.lists.get(name)
  if (!list) {
    list = t.all.filter((k) => (done === null || t.dist[done][k] === 0) && t.dist[goal][k] > 0)
    t.lists.set(name, list)
  }
  return list
}

export function lseFromKey(key: number): LseState {
  return decode(key)
}

export function randomLse(
  t: LseTables,
  done: LseGoal | null,
  goal: LseGoal,
  random: () => number = Math.random,
): LseState {
  const list = lsePositions(t, done, goal)
  return decode(list[Math.floor(random() * list.length)])
}

/**
 * M and U turns that lead from a finished cube to this position. A little
 * longer than needed, so that undoing it is not the best solution.
 */
export function lseScramble(t: LseTables, s: LseState, random: () => number = Math.random): string[] {
  for (const extra of [2, 1, 3, 0]) {
    const ways = solveLse(t, '4c', s, extra, 400)
    if (ways.length > 0) return invertAlg(ways[Math.floor(random() * ways.length)])
  }
  return []
}
