/**
 * The moment before two parts join. The join itself is easy to see, but the
 * same turn also moves pieces that are needed later. Often another layer can
 * be turned first without touching the parts that join, and that one turn
 * decides how easy the rest is. This lists those turns and what each one costs.
 */

import { BLOCKS, PIECE, applyCodeMove, blockCoord, type BlockId, type BlockState, type PieceId } from './block'
import { BLOCK_FAMILIES } from './blockSolver'
import { readFeatures } from './features'
import { explain, partName, type GuideStep } from './insight'
import { moveFamily, type MoveStr } from './moves'
import type { Puzzle } from './puzzle'
import { tidy } from './readAlg'

/** One way to make the join. */
export interface Way {
  /** The turn made first; empty when the parts join right away. */
  first: MoveStr[]
  /** All turns of the step, the join included. */
  turns: MoveStr[]
  /** A shortest way to end the block after that. */
  finish: MoveStr[]
  total: number
  /** The way the solution goes. */
  used: boolean
}

export interface LookAhead {
  /** Which step of the solution, counted from 0, and the index of its first turn. */
  step: number
  at: number
  /** What the join makes, e.g. "front square". */
  whole: string
  join: MoveStr
  /** The pieces that are left after it. */
  later: PieceId[]
  /** Layers that can be turned first without changing what the join makes. */
  free: string[]
  /** Those of them that hold a piece that is left. */
  useful: string[]
  /** Joining right away comes first, then the others, the shortest first. */
  ways: Way[]
}

/** For each position: a shortest way to finish that does not turn the layer of `after` again. */
export type FindFinishes = (coords: number[], after: MoveStr) => Promise<MoveStr[][]>

const SUFFIXES = ['', "'", '2']
/** With more pieces left than this, nobody can compare the choices by eye. */
const MOST_LEFT = 2
/** An end this short is easy to see, so there is nothing to prepare. */
const EASY_END = 2
/** Most ways to list. */
const MOST_WAYS = 5

type Plan = Omit<LookAhead, 'ways'> & { ways: (Omit<Way, 'finish' | 'total'> & { coord: number })[] }

function plan(puzzle: Puzzle, start: BlockState, moves: readonly MoveStr[], block: BlockId, step: GuideStep, index: number): Plan | null {
  if (step.later.length === 0 || step.later.length > MOST_LEFT) return null
  const run = (s: BlockState, turns: readonly MoveStr[]) => turns.reduce((x, m) => applyCodeMove(x, puzzle.codeMove(m)), s)
  const codeOf = (s: BlockState, id: PieceId) => (PIECE[id].kind === 'edge' ? s.edges : s.corners)[PIECE[id].slot]
  const built = BLOCKS[block].pieces.map((p) => p.id).filter((id) => !step.later.includes(id))
  const same = (a: BlockState, b: BlockState, ids: PieceId[]) => ids.every((id) => codeOf(a, id) === codeOf(b, id))

  const before = run(start, moves.slice(0, step.at))
  const own = tidy(step.turns.filter((t) => !t.ahead).map((t) => t.move))
  const join = own[own.length - 1]
  if (!join) return null
  const lead = own.slice(0, -1)
  const ready = run(before, lead)
  const direct = run(ready, [join])
  const actual = run(before, step.turns.map((t) => t.move))
  if (!same(direct, actual, built)) return null

  const ways: Plan['ways'] = [{ first: [], turns: own, coord: blockCoord(direct), used: false }]
  const free: string[] = []
  const useful: string[] = []
  // A wide turn comes last: where it does the same as a plain one, the plain one is listed.
  const families = [...BLOCK_FAMILIES[block]].sort((a, b) => Number(a === 'r') - Number(b === 'r'))
  for (const family of families) {
    if (family === moveFamily(join)) continue
    const fits = SUFFIXES.map((s) => family + s).filter((m) => same(run(ready, [m, join]), direct, built))
    if (family !== 'r' && fits.length === SUFFIXES.length) {
      free.push(family)
      if (!same(run(ready, [family]), ready, step.later)) useful.push(family)
    }
    for (const move of fits) {
      const coord = blockCoord(run(ready, [move, join]))
      if (!ways.some((w) => w.coord === coord)) ways.push({ first: [move], turns: tidy([...lead, move, join]), coord, used: false })
    }
  }
  const turns = step.turns.map((t) => t.move)
  const first = step.turns.filter((t) => t.ahead).map((t) => t.move)
  const coord = blockCoord(actual)
  const listed = ways.find((w) => w.coord === coord && w.turns.length === turns.length)
  if (listed) Object.assign(listed, { first, turns, used: true })
  else ways.push({ first, turns, coord, used: true })
  if (ways.length < 2) return null
  return { step: index, at: step.at, whole: partName(block, step.pieces), join, later: step.later, free, useful, ways }
}

/** Every moment of a solution where a free turn before the join is worth a look. */
export async function lookAhead(
  puzzle: Puzzle,
  finishes: FindFinishes,
  start: BlockState,
  moves: readonly MoveStr[],
  block: BlockId = 'fb',
  steps: readonly GuideStep[] = explain(puzzle, start, moves, block),
): Promise<LookAhead[]> {
  const plans = steps.map((s, i) => plan(puzzle, start, moves, block, s, i)).filter((p) => p !== null)
  const looks = await Promise.all(
    plans.map(async (p): Promise<LookAhead> => {
      const ends = await finishes(p.ways.map((w) => w.coord), p.join)
      const [direct, ...others] = p.ways.map(({ first, turns, used }, i): Way => {
        return { first, turns, used, finish: ends[i], total: turns.length + ends[i].length }
      })
      // Of two equally long ways, the one that leaves less to do after the join.
      others.sort((a, b) => a.total - b.total || a.finish.length - b.finish.length)
      const listed = others.slice(0, MOST_WAYS - 1)
      const own = others.find((w) => w.used)
      if (own && !listed.includes(own)) listed[listed.length - 1] = own
      return { ...p, ways: [direct, ...listed] }
    }),
  )
  return looks.filter((l) => l.ways[0].finish.length > EASY_END || !l.ways[0].used || saving(l) > 0)
}

const OPPOSITE = ['UD', 'DU', 'FB', 'BF']

/**
 * A solution that makes a square with its second turn, so that the first one
 * is there to prepare the rest; null for any other. The solver lists turns of
 * opposite layers in one fixed order, so these two may trade places.
 */
export function preparedFirst(puzzle: Puzzle, start: BlockState, moves: readonly MoveStr[], block: BlockId = 'fb'): MoveStr[] | null {
  const square = (turns: readonly MoveStr[]) => {
    const state = turns.reduce((s, m) => applyCodeMove(s, puzzle.codeMove(m)), start)
    const { chunks } = readFeatures(state, puzzle.rotations, BLOCKS[block])
    return chunks.frontSquare === 'home' || chunks.backSquare === 'home'
  }
  if (moves.length < 3 || square([]) || square(moves.slice(0, 1))) return null
  if (square(moves.slice(0, 2))) return [...moves]
  const [first, a, b, ...rest] = moves
  return OPPOSITE.includes(moveFamily(a) + moveFamily(b)) && square([first, b]) ? [first, b, a, ...rest] : null
}

/** The shortest way; joining right away wins a tie, and after it the way the solution goes. */
export function bestWay({ ways }: LookAhead): Way {
  const least = Math.min(...ways.map((w) => w.total))
  const equal = ways.filter((w) => w.total === least)
  return equal.find((w) => w.first.length === 0) ?? equal.find((w) => w.used) ?? equal[0]
}

/** How many moves the best way saves over the way that was used. */
export const saving = (look: LookAhead): number => (look.ways.find((w) => w.used)?.total ?? 0) - bestWay(look).total
