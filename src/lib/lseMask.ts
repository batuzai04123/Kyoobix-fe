import { edgeIsGood, lseFromCube, readOrientation, type LseGoal } from '../cube/lse'
import { CMLL_NAMES, FB_NAMES, SB_NAMES, STEP_MASKS, buildMask, type PieceMask } from '../cube/mask'
import type { Puzzle } from '../cube/puzzle'

const EDGES = ['UF', 'UR', 'UB', 'UL', 'DF', 'DB']
const REST = [...FB_NAMES, ...SB_NAMES]

const SIDES = buildMask({ bright: ['UL', 'UR', ...CMLL_NAMES], dim: REST, rest: 'ignored' })
const cache = new Map<string, PieceMask>()

/**
 * What to light up while working on each part of the last six edges.
 * Orienting: the edges that are the wrong way round and the centre on top.
 * Left and right edges: those two, and the corners they belong between.
 */
export function lseMask(
  puzzle: Puzzle | null,
  goal: LseGoal,
  scramble: readonly string[],
  moves: readonly string[] = [],
): PieceMask {
  if (goal === '4c') return STEP_MASKS.lse
  if (goal === '4b') return SIDES
  const state = puzzle && lseFromCube(puzzle.cube(scramble, moves))
  if (!state) return STEP_MASKS.lse
  // With yellow or white off the top, "wrong way round" has no meaning yet.
  const bad = readOrientation(state).centersReady ? EDGES.filter((_, i) => !edgeIsGood(state.edges[i])) : []
  const key = bad.join()
  let mask = cache.get(key)
  if (!mask) {
    mask = buildMask({ bright: [...bad, 'U', 'D'], dim: [...REST, 'F', 'B'], rest: 'ignored' })
    cache.set(key, mask)
  }
  return mask
}

