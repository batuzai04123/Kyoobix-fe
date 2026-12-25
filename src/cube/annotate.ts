import { BLOCKS, type BlockId } from './block'
import { describeChange, readFeatures } from './features'
import type { MoveStr } from './moves'
import type { Puzzle } from './puzzle'

export interface AnnotatedMove {
  move: MoveStr
  /** What this move achieved for the block; empty for a setup move. */
  notes: string[]
}

/** Walk through a solution and say what each move does for the block. */
export function annotate(puzzle: Puzzle, scramble: readonly MoveStr[], moves: readonly MoveStr[], block: BlockId = 'fb'): AnnotatedMove[] {
  let before = readFeatures(puzzle.blockState(block, scramble), puzzle.rotations, BLOCKS[block])
  return moves.map((move, i) => {
    const after = readFeatures(puzzle.blockState(block, scramble, moves.slice(0, i + 1)), puzzle.rotations, BLOCKS[block])
    const notes = describeChange(before, after)
    before = after
    return { move, notes }
  })
}

export interface AnnotatedChunk {
  moves: MoveStr[]
  note: string
}

/**
 * Group moves so that every group ends on something visible happening.
 * "R2 U2 M'" with the note "joins the corner and the edge" reads better than
 * three separate lines of which two say nothing.
 */
export function annotateChunks(
  puzzle: Puzzle,
  scramble: readonly MoveStr[],
  moves: readonly MoveStr[],
  block: BlockId = 'fb',
): AnnotatedChunk[] {
  const chunks: AnnotatedChunk[] = []
  let pending: MoveStr[] = []
  for (const step of annotate(puzzle, scramble, moves, block)) {
    pending.push(step.move)
    if (step.notes.length > 0) {
      chunks.push({ moves: pending, note: step.notes.join('. ') })
      pending = []
    }
  }
  if (pending.length > 0) chunks.push({ moves: pending, note: '' })
  return chunks
}
