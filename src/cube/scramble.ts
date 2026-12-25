/**
 * Scrambles.
 *
 *  - randomFullScramble: a normal competition-style random-state scramble.
 *  - fullScrambleFor: a whole-cube scramble whose block pieces land
 *    exactly where we want them, so a "3 moves from solved" case can still
 *    look like a real scrambled cube.
 */

import { KTransformation } from 'cubing/kpuzzle'
import { randomScrambleForEvent } from 'cubing/scramble'
import { experimentalSolve3x3x3IgnoringCenters } from 'cubing/search'
import { BLOCKS, FIRST_BLOCK, HOLD, HOLD_PATTERN, type BlockId, type BlockState } from './block'
import { parseAlg, type MoveStr } from './moves'
import type { Puzzle } from './puzzle'

/** cubing.js writes half turns as "R2'" now and then. */
function tidy(alg: string): MoveStr[] {
  return parseAlg(alg).map((m) => m.replace("2'", '2'))
}

export async function randomFullScramble(): Promise<MoveStr[]> {
  return tidy((await randomScrambleForEvent('333')).toString())
}

function shuffled<T>(items: T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function isOddPermutation(perm: number[]): boolean {
  const seen = perm.map(() => false)
  let odd = false
  for (let i = 0; i < perm.length; i++) {
    if (seen[i]) continue
    let len = 0
    for (let j = i; !seen[j]; j = perm[j]) {
      seen[j] = true
      len++
    }
    if (len % 2 === 0) odd = !odd
  }
  return odd
}

/** Fill one orbit: block pieces where asked, everything else at random. */
function fillOrbit(count: number, orientations: number, fixed: Map<number, { piece: number; ori: number }>) {
  const pieces = new Array<number>(count).fill(-1)
  const orientation = new Array<number>(count).fill(0)
  const used = new Set<number>()
  for (const [pos, { piece, ori }] of fixed) {
    pieces[pos] = piece
    orientation[pos] = ori
    used.add(piece)
  }
  const rest = shuffled([...Array(count).keys()].filter((p) => !used.has(p)))
  const free: number[] = []
  for (let pos = 0; pos < count; pos++) {
    if (pieces[pos] !== -1) continue
    pieces[pos] = rest.pop() as number
    orientation[pos] = Math.floor(Math.random() * orientations)
    free.push(pos)
  }
  // A real cube's twists and flips always add up to a multiple of 3 / 2.
  const sum = orientation.reduce((a, b) => a + b, 0)
  orientation[free[0]] = (orientation[free[0]] + orientations - (sum % orientations)) % orientations
  return { pieces, orientation, free }
}

/** For the Second Block the First Block is left finished. */
export async function fullScrambleFor(puzzle: Puzzle, state: BlockState, block: BlockId = 'fb'): Promise<MoveStr[]> {
  const fixedEdges = new Map<number, { piece: number; ori: number }>()
  const fixedCorners = new Map<number, { piece: number; ori: number }>()
  const place = (id: BlockId, s: BlockState) => {
    for (const p of BLOCKS[id].pieces) {
      if (p.kind === 'edge') {
        const code = s.edges[p.slot]
        fixedEdges.set(Math.floor(code / 2), { piece: p.piece, ori: code % 2 })
      } else {
        const code = s.corners[p.slot]
        fixedCorners.set(Math.floor(code / 3), { piece: p.piece, ori: code % 3 })
      }
    }
  }
  place(block, state)
  if (block === 'sb') place('fb', FIRST_BLOCK.solved)
  const edges = fillOrbit(12, 2, fixedEdges)
  const corners = fillOrbit(8, 3, fixedCorners)
  // Edges and corners must be mixed up "equally oddly"; swap two loose edges if not.
  if (isOddPermutation(edges.pieces) !== isOddPermutation(corners.pieces)) {
    const [a, b] = edges.free
    ;[edges.pieces[a], edges.pieces[b]] = [edges.pieces[b], edges.pieces[a]]
    ;[edges.orientation[a], edges.orientation[b]] = [edges.orientation[b], edges.orientation[a]]
  }

  const { kpuzzle } = puzzle
  const target = new KTransformation(kpuzzle, {
    EDGES: { permutation: edges.pieces, orientationDelta: edges.orientation },
    CORNERS: { permutation: corners.pieces, orientationDelta: corners.orientation },
    CENTERS: { permutation: HOLD_PATTERN.centersAt, orientationDelta: [0, 0, 0, 0, 0, 0] },
  })
  // target = hold rotation, then the scramble. Peel the rotation off the front.
  const scrambleOnly = kpuzzle.algToTransformation(HOLD).invert().applyTransformation(target)
  const solution = await experimentalSolve3x3x3IgnoringCenters(scrambleOnly.toKPattern())
  return tidy(solution.invert().toString())
}
