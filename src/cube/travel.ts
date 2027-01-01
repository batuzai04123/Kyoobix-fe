/**
 * Where pieces are after a few turns. A plan is made without turning the
 * cube, so the planner has to know this for every piece that still waits.
 */

import { FACING, PIECE, applyCodeMove, locatePiece, positionWords, type BlockState, type PieceId, type PieceLocation } from './block'
import type { MoveStr } from './moves'
import type { Puzzle } from './puzzle'

export interface PieceTravel {
  id: PieceId
  from: PieceLocation
  to: PieceLocation
  /** False when the piece is where it was, and faces the same way. */
  moved: boolean
}

/** Each of these pieces before and after the turns. */
export function pieceTravel(puzzle: Puzzle, state: BlockState, turns: readonly MoveStr[], pieces: readonly PieceId[]): PieceTravel[] {
  const after = turns.reduce((s, m) => applyCodeMove(s, puzzle.codeMove(m)), state)
  return pieces.map((id) => {
    const from = locatePiece(state, PIECE[id])
    const to = locatePiece(after, PIECE[id])
    return { id, from, to, moved: from.position !== to.position || from.sideFace !== to.sideFace }
  })
}

/** "top-back, red facing up", or "in place". */
export function placeWords(at: PieceLocation, color: string): string {
  return at.solved ? 'in place' : `${positionWords(at.position)}, ${color} facing ${FACING[at.sideFace]}`
}

/** What happens to one waiting piece, as a sentence without its name: "goes from the top-back to the bottom-back, red facing back". */
export function travelWords(t: PieceTravel, color: string): string {
  if (!t.moved) return `stays at the ${placeWords(t.from, color)}`
  if (t.to.solved) return `goes from the ${positionWords(t.from.position)} to its place in the block`
  if (t.from.position === t.to.position) return `stays at the ${positionWords(t.to.position)}, but ${color} now faces ${FACING[t.to.sideFace]}`
  return `goes from the ${positionWords(t.from.position)} to the ${placeWords(t.to, color)}`
}
