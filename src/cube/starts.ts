/**
 * Where to start a block. Four pairs of neighbours can be joined first; the
 * one that needs the fewest turns is a good first goal. Over random positions
 * that costs about half a move more than a perfect solution, and it is
 * something a person can count during inspection.
 */

import { BLOCKS, PIECE, applyCodeMove, type BlockId, type BlockState, type PieceId } from './block'
import { BLOCK_FAMILIES } from './blockSolver'
import { partName } from './insight'
import type { MoveStr } from './moves'
import type { Puzzle } from './puzzle'

export interface Start {
  pieces: [PieceId, PieceId]
  name: string
  /** Fewest turns that join the two pieces; 0 when they are joined already. */
  turns: number
  /** Every way to join them in that many turns. */
  paths: MoveStr[][]
}

const codeOf = (s: BlockState, id: PieceId) => (PIECE[id].kind === 'edge' ? s.edges : s.corners)[PIECE[id].slot]

export function findStarts(puzzle: Puzzle, state: BlockState, block: BlockId = 'fb'): Start[] {
  const [bottom, front, back, frontCorner, backCorner] = BLOCKS[block].pieces.map((p) => p.id)
  const moves = BLOCK_FAMILIES[block].flatMap((f) => [f, `${f}'`, `${f}2`]).map((move) => ({ move, code: puzzle.codeMove(move) }))
  const pairs: [PieceId, PieceId][] = [
    [frontCorner, front],
    [frontCorner, bottom],
    [backCorner, bottom],
    [backCorner, back],
  ]
  return pairs.map((pieces) => {
    const [a, b] = pieces
    const joined = (s: BlockState) => puzzle.rotations.frame[a][codeOf(s, a)] === puzzle.rotations.frame[b][codeOf(s, b)]
    // Only the two pieces matter, so there are few positions to visit.
    const seen = new Set<number>()
    const key = (s: BlockState) => codeOf(s, a) * 24 + codeOf(s, b)
    let layer: { state: BlockState; path: MoveStr[] }[] = [{ state, path: [] }]
    seen.add(key(state))
    for (;;) {
      const found = layer.filter((x) => joined(x.state))
      if (found.length > 0) return { pieces, name: partName(block, pieces), turns: found[0].path.length, paths: found.map((x) => x.path) }
      const next = layer.flatMap(({ state: s, path }) =>
        moves
          .filter(({ move }) => move[0] !== path[path.length - 1]?.[0])
          .map(({ move, code }) => ({ state: applyCodeMove(s, code), path: [...path, move] }))
          .filter((x) => !seen.has(key(x.state))),
      )
      for (const x of next) seen.add(key(x.state))
      layer = next
      if (layer.length === 0) return { pieces, name: partName(block, pieces), turns: 0, paths: [] }
    }
  })
}

export interface RatedStart extends Start {
  /** Moves for the whole block when it begins with this pair. */
  total: number
}

/** Fewest turns first; between equals, the one that leads to the shorter block. */
export const byEase = (a: RatedStart, b: RatedStart) => a.turns - b.turns || a.total - b.total
