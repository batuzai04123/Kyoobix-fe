/**
 * Exact block solver.
 *
 * The five First Block pieces have about 5.3 million arrangements, the five
 * Second Block pieces about 1.1 million (they can only use the places the
 * finished First Block leaves open, and only R, r, U and M turns). That is small
 * enough to walk through all of them once (breadth-first from the solved
 * block) and remember, for every arrangement, how many moves it is from
 * solved. With that table every question is a lookup:
 *
 *  - "how far am I?"            -> one read
 *  - "show me every best way"   -> follow moves that get closer
 *  - "give me a 3-move case"    -> pick a stored arrangement at distance 3
 *
 * Moves are counted in slice turn metric: U, U2, M', r2... are one move each.
 */

import {
  CORNER_COORDS,
  EDGE_COORDS,
  BLOCK_COORDS,
  FIRST_BLOCK,
  PIECE,
  applyCodeMove,
  blockCoord,
  blockStateFromCoord,
  type BlockDef,
  type BlockId,
  type CodeMove,
  type PieceId,
  type BlockState,
} from './block'
import { appendMove, moveFamily } from './moves'

export const SOLVER_FAMILIES = ['U', 'D', 'L', 'R', 'F', 'B', 'M', 'r'] as const
const SUFFIX = ['', '2', "'"]

/** 24 moves: family index * 3 + (0 quarter, 1 half, 2 prime). */
export const SOLVER_MOVES: string[] = SOLVER_FAMILIES.flatMap((f) => SUFFIX.map((s) => f + s))

const N_MOVES = SOLVER_MOVES.length
const UNSEEN = 255
/** Turns each block may use. The second must leave the first alone. */
export const BLOCK_FAMILIES: Record<BlockId, readonly string[]> = {
  fb: SOLVER_FAMILIES,
  sb: ['U', 'R', 'M', 'r'],
}

/**
 * Arrangements of the five pieces.
 * First Block: 24*22*20 for the edges x 24*21 for the corners.
 * Second Block: 18*16*14 x 18*15, with nine edge and six corner places open.
 */
export const REACHABLE: Record<BlockId, number> = { fb: 10560 * 504, sb: 4032 * 270 }
export const REACHABLE_STATES = REACHABLE.fb

/**
 * How awkward each move is to turn, roughly. Used only to order solutions of
 * equal length. Values follow the spirit of the cost table in Onionhoney's
 * Roux trainers: right hand and U turns are cheap, B and D turns cost more.
 */
const MOVE_COST: Record<string, number> = {
  U: 0.8, "U'": 0.8, U2: 1.0,
  R: 0.8, "R'": 0.8, R2: 1.2,
  r: 1.0, "r'": 1.0, r2: 1.3,
  L: 1.0, "L'": 1.0, L2: 1.4,
  F: 1.0, "F'": 1.0, F2: 1.6,
  B: 1.6, "B'": 1.6, B2: 2.0,
  D: 1.3, "D'": 1.3, D2: 1.6,
  M: 1.5, "M'": 1.2, M2: 1.6,
}

export function ergonomicCost(moves: readonly string[]): number {
  return moves.reduce((sum, m) => sum + (MOVE_COST[m] ?? 1.4), 0)
}

/**
 * Which moves may follow which, so that the same sequence is never listed
 * twice in a different spelling:
 *  - never turn the same layer twice in a row
 *  - opposite faces commute, so fix their order (U before D, F before B)
 *  - R, r, M and L all turn around the same axis: allow R-or-r, then M,
 *    then L, and never the pairs that are just another way to write a
 *    wide or plain turn (R M' is r, r M is R)
 */
function buildAllowed(): Int8Array[] {
  const fam = (m: number) => SOLVER_FAMILIES[Math.floor(m / 3)]
  const axisRank: Record<string, number> = { R: 0, r: 0, M: 1, L: 2 }
  const allowed: Int8Array[] = []
  for (let last = -1; last < N_MOVES; last++) {
    const list: number[] = []
    for (let m = 0; m < N_MOVES; m++) {
      if (last >= 0) {
        const a = fam(last)
        const b = fam(m)
        if (a === b) continue
        if (a === 'D' && b === 'U') continue
        if (a === 'B' && b === 'F') continue
        if (a in axisRank && b in axisRank) {
          if (axisRank[b] <= axisRank[a]) continue
          const pa = last % 3
          const pb = m % 3
          if (a === 'R' && b === 'M' && pb === 2 - pa) continue // R M' = r
          if (a === 'r' && b === 'M' && pb === pa) continue // r M = R
        }
      }
      list.push(m)
    }
    allowed.push(Int8Array.from(list))
  }
  return allowed
}

const ALLOWED_AFTER = buildAllowed()

function allowedFor(block: BlockId): Int8Array[] {
  return ALLOWED_AFTER.map((list) => list.filter((m) => BLOCK_FAMILIES[block].includes(SOLVER_FAMILIES[Math.floor(m / 3)])))
}

export interface BlockTables {
  block: BlockDef
  /** Coordinate of the finished block. */
  solved: number
  /** Which moves may follow each move (index 0: at the start). */
  allowedAfter: Int8Array[]
  /** Moves from solved for every coordinate (255 = cannot happen). */
  dist: Uint8Array
  edgeMove: Uint16Array
  cornerMove: Uint16Array
  /** Every reachable coordinate, ordered by distance. */
  order: Int32Array
  /** order[levelStart[d] .. levelStart[d + 1]) are the states at distance d. */
  levelStart: number[]
  maxDepth: number
}

export interface BlockSolution {
  moves: string[]
  cost: number
}

export function buildBlockTables(
  codeMoves: readonly CodeMove[],
  onProgress?: (fraction: number) => void,
  block: BlockDef = FIRST_BLOCK,
): BlockTables {
  const reachable = REACHABLE[block.id]
  const solved = blockCoord(block.solved)
  const allowedAfter = allowedFor(block.id)
  const usable = allowedAfter[0]
  if (codeMoves.length !== N_MOVES) throw new Error('need one code table per solver move')

  const edgeMove = new Uint16Array(N_MOVES * EDGE_COORDS)
  const cornerMove = new Uint16Array(N_MOVES * CORNER_COORDS)
  for (let m = 0; m < N_MOVES; m++) {
    const e = codeMoves[m].edge
    const c = codeMoves[m].corner
    let i = m * EDGE_COORDS
    for (let k = 0; k < 24; k++)
      for (let j = 0; j < 24; j++)
        for (let h = 0; h < 24; h++) edgeMove[i++] = e[h] + 24 * e[j] + 576 * e[k]
    i = m * CORNER_COORDS
    for (let j = 0; j < 24; j++) for (let h = 0; h < 24; h++) cornerMove[i++] = c[h] + 24 * c[j]
  }

  const dist = new Uint8Array(BLOCK_COORDS).fill(UNSEEN)
  const order = new Int32Array(reachable)
  const levelStart = [0]
  dist[solved] = 0
  order[0] = solved
  let head = 0
  let tail = 1
  let depth = 0
  let levelEnd = 1
  while (head < tail) {
    if (head === levelEnd) {
      depth++
      levelStart.push(head)
      levelEnd = tail
      onProgress?.(tail / reachable)
    }
    const s = order[head++]
    const c = s % CORNER_COORDS
    const e = (s - c) / CORNER_COORDS
    for (let i = 0; i < usable.length; i++) {
      const m = usable[i]
      const next = edgeMove[m * EDGE_COORDS + e] * CORNER_COORDS + cornerMove[m * CORNER_COORDS + c]
      if (dist[next] === UNSEEN) {
        dist[next] = depth + 1
        order[tail++] = next
      }
    }
  }
  if (tail !== reachable) throw new Error(`expected ${reachable} states, reached ${tail}`)
  levelStart.push(tail)
  onProgress?.(1)
  return { block, solved, allowedAfter, dist, edgeMove, cornerMove, order, levelStart, maxDepth: depth }
}

function step(t: BlockTables, coord: number, m: number): number {
  const c = coord % CORNER_COORDS
  const e = (coord - c) / CORNER_COORDS
  return t.edgeMove[m * EDGE_COORDS + e] * CORNER_COORDS + t.cornerMove[m * CORNER_COORDS + c]
}

export function applySolverMoves(t: BlockTables, coord: number, moves: readonly string[]): number {
  let s = coord
  for (const name of moves) {
    const m = SOLVER_MOVES.indexOf(name)
    if (m < 0) throw new Error(`"${name}" is not a solver move`)
    s = step(t, s, m)
  }
  return s
}

export function distanceOf(t: BlockTables, coord: number): number {
  const d = t.dist[coord]
  if (d === UNSEEN) throw new Error(`not a ${t.block.name} position that can be solved with its turns`)
  return d
}

/** How many positions are exactly d moves from solved. */
export function depthHistogram(t: BlockTables): number[] {
  return t.levelStart.slice(0, -1).map((start, d) => t.levelStart[d + 1] - start)
}

/**
 * Every solution of exactly `length` moves, up to `limit`. With length equal
 * to the distance these are all the shortest solutions.
 */
function solutionsOfLength(t: BlockTables, coord: number, length: number, limit: number): string[][] {
  const found: string[][] = []
  const path: number[] = []
  const walk = (s: number, left: number, last: number) => {
    if (found.length >= limit) return
    if (left === 0) {
      if (s === t.solved) found.push(path.map((m) => SOLVER_MOVES[m]))
      return
    }
    const options = t.allowedAfter[last + 1]
    for (let i = 0; i < options.length; i++) {
      const m = options[i]
      const next = step(t, s, m)
      const d = t.dist[next]
      if (d > left - 1) continue
      if (d === 0 && left > 1) continue // do not pass through solved
      path.push(m)
      walk(next, left - 1, m)
      path.pop()
      if (found.length >= limit) return
    }
  }
  walk(coord, length, -1)
  return found
}

/** True when one move can simply be left out: a shorter solution with padding. */
function hasSpareMove(t: BlockTables, coord: number, moves: readonly string[]): boolean {
  return moves.some((_, i) => applySolverMoves(t, coord, [...moves.slice(0, i), ...moves.slice(i + 1)]) === t.solved)
}

export interface SolveOptions {
  /** Also list solutions this many moves longer than the shortest. */
  slack?: number
  /** Most solutions to return. */
  limit?: number
}

export function solveBlock(t: BlockTables, coord: number, opts: SolveOptions = {}): BlockSolution[] {
  const { slack = 0, limit = 12 } = opts
  const best = distanceOf(t, coord)
  if (best === 0) return []
  const all: BlockSolution[] = []
  for (let extra = 0; extra <= slack; extra++) {
    for (const moves of solutionsOfLength(t, coord, best + extra, 4000)) {
      if (extra > 0 && hasSpareMove(t, coord, moves)) continue
      all.push({ moves, cost: ergonomicCost(moves) })
    }
  }
  all.sort((a, b) => a.moves.length - b.moves.length || a.cost - b.cost)
  return all.slice(0, limit)
}

/**
 * A shortest way to finish that does not begin by turning the layer of
 * `after` again. That would undo or change the join that was just made.
 */
export function finishAfter(t: BlockTables, coord: number, after: string): string[] {
  const best = distanceOf(t, coord)
  if (best === 0) return []
  for (let length = best; ; length++) {
    const fitting = solutionsOfLength(t, coord, length, 4000).filter((moves) => moveFamily(moves[0]) !== moveFamily(after))
    if (fitting.length > 0) return fitting.reduce((a, b) => (ergonomicCost(b) < ergonomicCost(a) ? b : a))
  }
}

/** A uniformly random position exactly `depth` moves from solved. */
export function randomCoordAtDepth(t: BlockTables, depth: number, random: () => number = Math.random): number {
  const d = Math.max(0, Math.min(t.maxDepth, depth))
  const start = t.levelStart[d]
  const count = t.levelStart[d + 1] - start
  return t.order[start + Math.floor(random() * count)]
}

/**
 * A random way of solving `coord` in exactly `length` moves, or null when no
 * such sequence exists. Its inverse makes a scramble that does not give the
 * shortest solution away.
 */
export function randomSolutionOfLength(
  t: BlockTables,
  coord: number,
  length: number,
  random: () => number = Math.random,
): string[] | null {
  const path: number[] = []
  let budget = 200000
  const walk = (s: number, left: number, last: number): boolean => {
    if (left === 0) return s === t.solved
    if (budget-- <= 0) return false
    const options = Array.from(t.allowedAfter[last + 1])
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[options[i], options[j]] = [options[j], options[i]]
    }
    for (const m of options) {
      const next = step(t, s, m)
      const d = t.dist[next]
      if (d > left - 1 || (d === 0 && left > 1)) continue
      path.push(m)
      if (walk(next, left - 1, m)) return true
      path.pop()
    }
    return false
  }
  return walk(coord, length, -1) ? path.map((m) => SOLVER_MOVES[m]) : null
}

/** A random position with some pieces already home, for drilling the rest. */
export function randomCoordWith(t: BlockTables, home: readonly PieceId[], random: () => number = Math.random): number {
  for (;;) {
    const pick = () => Math.floor(random() * 24)
    const state: BlockState = { edges: [pick(), pick(), pick()], corners: [pick(), pick()], centerHome: true }
    for (const id of home) {
      const p = PIECE[id]
      if (p.kind === 'edge') state.edges[p.slot] = t.block.solved.edges[p.slot]
      else state.corners[p.slot] = t.block.solved.corners[p.slot]
    }
    const coord = blockCoord(state)
    if (t.dist[coord] !== UNSEEN && t.dist[coord] > 0) return coord
  }
}

/**
 * A position where one turn makes a square, but another turn before it makes
 * the last two pieces easier. Taking that turn is a shortest solution.
 */
export function randomCoordToPrepare(t: BlockTables, random: () => number = Math.random): number {
  const [bottom, front, back, frontCorner, backCorner] = t.block.pieces.map((p) => p.id)
  const squares: { pieces: PieceId[]; joins: string[] }[] = [
    { pieces: [bottom, frontCorner, front], joins: ['F', 'D'] },
    { pieces: [bottom, backCorner, back], joins: ['B', 'D'] },
  ]
  const move = (family: string, turn: number) => SOLVER_FAMILIES.indexOf(family as (typeof SOLVER_FAMILIES)[number]) * 3 + turn
  const pick = (n: number) => Math.floor(random() * n)
  for (;;) {
    const square = squares[pick(2)]
    const joins = square.joins[pick(2)]
    const turn = pick(3)
    // Taking a random turn back out of a finished square leaves it one turn from done.
    const coord = step(t, randomCoordWith(t, square.pieces, random), move(joins, 2 - turn))
    const join = move(joins, turn)
    const best = t.dist[coord]
    if (1 + t.dist[step(t, coord, join)] <= best) continue
    // Only turns of layers that hold no piece of the square.
    for (const family of ['U', 'R'])
      for (let k = 0; k < 3; k++) {
        const ready = step(t, step(t, coord, move(family, k)), join)
        if (2 + t.dist[ready] === best && t.dist[ready] > 0 && t.dist[ready] <= 2 && squareStands(ready, square.pieces, t.block)) return coord
      }
  }
}

function squareStands(coord: number, pieces: readonly PieceId[], block: BlockDef): boolean {
  const state = blockStateFromCoord(coord)
  return pieces.every((id) => {
    const p = PIECE[id]
    return p.kind === 'edge' ? state.edges[p.slot] === block.solved.edges[p.slot] : state.corners[p.slot] === block.solved.corners[p.slot]
  })
}

/**
 * First Block plus the bottom-right edge of the second, solved together:
 * the plan experienced solvers make in inspection. There is no table for
 * six pieces; the First Block table and a tiny one for the extra edge rule
 * out dead ends well enough to search directly.
 */
export function solveWithBottomRight(
  t: BlockTables,
  codeMoves: readonly CodeMove[],
  coord: number,
  edge: number,
  limit = 8,
): BlockSolution[] {
  const goal = PIECE.DR.homePosition * 2
  const dist = new Uint8Array(24).fill(UNSEEN)
  dist[goal] = 0
  const queue = [goal]
  for (const c of queue)
    for (let m = 0; m < N_MOVES; m++) {
      const next = codeMoves[m].edge[c]
      if (dist[next] === UNSEEN) {
        dist[next] = dist[c] + 1
        queue.push(next)
      }
    }
  const found: string[][] = []
  const path: number[] = []
  const walk = (s: number, e: number, left: number, last: number) => {
    if (left === 0) {
      if (s === t.solved && e === goal) found.push(path.map((m) => SOLVER_MOVES[m]))
      return
    }
    const options = t.allowedAfter[last + 1]
    for (let i = 0; i < options.length && found.length < 400; i++) {
      const m = options[i]
      const e2 = codeMoves[m].edge[e]
      if (dist[e2] > left - 1) continue
      const s2 = step(t, s, m)
      if (t.dist[s2] > left - 1) continue
      path.push(m)
      walk(s2, e2, left - 1, m)
      path.pop()
    }
  }
  for (let length = Math.max(distanceOf(t, coord), dist[edge]); found.length === 0 && length <= 14; length++) {
    walk(coord, edge, length, -1)
  }
  return found
    .map((moves) => ({ moves, cost: ergonomicCost(moves) }))
    .sort((a, b) => a.cost - b.cost)
    .slice(0, limit)
}

/* ------------------------------------------------------------------ */
/* The beginner route: solve the block in stages                       */
/* ------------------------------------------------------------------ */

/** Distance table for "these few pieces are home", ignoring the rest. */
interface StageTable {
  pieces: PieceId[]
  dist: Uint8Array
}

function stageKey(pieces: readonly PieceId[], state: BlockState): number {
  let key = 0
  for (let i = pieces.length - 1; i >= 0; i--) {
    const p = PIECE[pieces[i]]
    key = key * 24 + (p.kind === 'edge' ? state.edges[p.slot] : state.corners[p.slot])
  }
  return key
}

function buildStage(codeMoves: readonly CodeMove[], pieces: PieceId[], block: BlockId): StageTable {
  const usable = allowedFor(block)[0]
  const defs = pieces.map((id) => PIECE[id])
  const size = 24 ** pieces.length
  const dist = new Uint8Array(size).fill(UNSEEN)
  const codes = new Array<number>(pieces.length)
  let goal = 0
  for (let i = defs.length - 1; i >= 0; i--) {
    goal = goal * 24 + defs[i].homePosition * (defs[i].kind === 'edge' ? 2 : 3)
  }
  dist[goal] = 0
  let frontier = [goal]
  for (let depth = 0; frontier.length > 0; depth++) {
    const next: number[] = []
    for (const key of frontier) {
      let k = key
      for (let i = 0; i < defs.length; i++) {
        codes[i] = k % 24
        k = (k - codes[i]) / 24
      }
      for (const m of usable) {
        let nk = 0
        for (let i = defs.length - 1; i >= 0; i--) {
          const table = defs[i].kind === 'edge' ? codeMoves[m].edge : codeMoves[m].corner
          nk = nk * 24 + table[codes[i]]
        }
        if (dist[nk] === UNSEEN) {
          dist[nk] = depth + 1
          next.push(nk)
        }
      }
    }
    frontier = next
  }
  return { pieces, dist }
}

export interface RouteTables {
  allowedAfter: Int8Array[]
  codeMoves: readonly CodeMove[]
  bottomEdge: StageTable
  backSquare: StageTable
  frontSquare: StageTable
}

export function buildRouteTables(codeMoves: readonly CodeMove[], block: BlockDef = FIRST_BLOCK): RouteTables {
  const [bottom, front, back, frontCorner, backCorner] = block.pieces.map((p) => p.id)
  return {
    allowedAfter: allowedFor(block.id),
    codeMoves,
    bottomEdge: buildStage(codeMoves, [bottom], block.id),
    backSquare: buildStage(codeMoves, [bottom, backCorner, back], block.id),
    frontSquare: buildStage(codeMoves, [bottom, frontCorner, front], block.id),
  }
}

function applyNamed(codeMoves: readonly CodeMove[], state: BlockState, moves: readonly string[]): BlockState {
  let s = state
  for (const name of moves) s = applyCodeMove(s, codeMoves[SOLVER_MOVES.indexOf(name)])
  return s
}

/** Every shortest way to finish one stage, up to `limit`. */
function stageSolutions(rt: RouteTables, stage: StageTable, state: BlockState, limit: number): string[][] {
  const found: string[][] = []
  const path: number[] = []
  const walk = (s: BlockState, left: number, last: number) => {
    if (left === 0) {
      found.push(path.map((m) => SOLVER_MOVES[m]))
      return
    }
    const options = rt.allowedAfter[last + 1]
    for (let i = 0; i < options.length && found.length < limit; i++) {
      const m = options[i]
      const next = applyCodeMove(s, rt.codeMoves[m])
      if (stage.dist[stageKey(stage.pieces, next)] !== left - 1) continue
      path.push(m)
      walk(next, left - 1, m)
      path.pop()
    }
  }
  walk(state, stage.dist[stageKey(stage.pieces, state)], -1)
  return found
}

export interface RouteStage {
  label: string
  moves: string[]
}

export interface BlockRoute {
  id: 'backFirst' | 'frontFirst'
  name: string
  stages: RouteStage[]
  /** All stages joined, with turns of the same layer merged. */
  moves: string[]
}

/**
 * Solve the way the lessons teach it: bottom edge, then a square, then the
 * last pair. Each stage is as short as it can be; among equally short
 * choices the one that leaves the least work for later stages wins.
 */
export function beginnerRoutes(t: BlockTables, rt: RouteTables, state: BlockState): BlockRoute[] {
  const plans: { id: BlockRoute['id']; name: string; square: StageTable; squareLabel: string; lastLabel: string }[] = [
    { id: 'backFirst', name: 'Back square first', square: rt.backSquare, squareLabel: 'Back square', lastLabel: 'Front pair' },
    { id: 'frontFirst', name: 'Front square first', square: rt.frontSquare, squareLabel: 'Front square', lastLabel: 'Back pair' },
  ]
  const routes: BlockRoute[] = []
  for (const plan of plans) {
    let best: { stages: string[][]; total: number; raw: number; cost: number } | null = null
    for (const first of stageSolutions(rt, rt.bottomEdge, state, 12)) {
      const afterFirst = applyNamed(rt.codeMoves, state, first)
      for (const second of stageSolutions(rt, plan.square, afterFirst, 24)) {
        const afterSecond = applyNamed(rt.codeMoves, afterFirst, second)
        const third = solveBlock(t, blockCoord(afterSecond), { limit: 1 })[0]?.moves ?? []
        const joined = [...first, ...second, ...third].reduce<string[]>(appendMove, [])
        const cost = ergonomicCost(joined)
        const raw = first.length + second.length + third.length
        const better =
          !best ||
          joined.length < best.total ||
          (joined.length === best.total && (raw < best.raw || (raw === best.raw && cost < best.cost)))
        if (better) best = { stages: [first, second, third], total: joined.length, raw, cost }
      }
    }
    if (!best) continue
    const labels = ['Bottom edge', plan.squareLabel, plan.lastLabel]
    routes.push({
      id: plan.id,
      name: plan.name,
      stages: best.stages.map((moves, i) => ({ label: labels[i], moves })),
      moves: best.stages.flat().reduce<string[]>(appendMove, []),
    })
  }
  routes.sort((a, b) => a.moves.length - b.moves.length)
  // Sometimes both orders come out as the very same moves: list them once.
  if (routes.length === 2 && routes[0].moves.join(' ') === routes[1].moves.join(' ')) {
    return [{ ...routes[0], name: 'Either square first' }]
  }
  return routes
}
