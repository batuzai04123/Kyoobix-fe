/**
 * Glue between cubing.js and the cube model. cubing.js knows how
 * every move permutes the pieces; everything here is derived from that, so
 * no cube mechanics are typed in by hand.
 */

import type { KPuzzle } from 'cubing/kpuzzle'
import { cube3x3x3 } from 'cubing/puzzles'
import {
  HOLD,
  codeMoveFrom,
  BLOCKS,
  blockStateFromPattern,
  type BlockId,
  type CodeMove,
  type BlockState,
  type PatternData,
  type TransformationData,
} from './block'
import { buildRotations, type Rotations } from './features'
import { SOLVER_MOVES } from './blockSolver'
import { joinAlg, type MoveStr } from './moves'
import { buildWholeFrames, readCube, type CubeState, type WholeFrames } from './whole'

export interface Puzzle {
  kpuzzle: KPuzzle
  rotations: Rotations
  frames: WholeFrames
  /** Code tables for the 24 solver moves, in SOLVER_MOVES order. */
  solverCodeMoves: CodeMove[]
  /** How a move, or a whole algorithm written as one string, carries every piece. */
  codeMove(move: MoveStr): CodeMove
  cube(scramble: readonly MoveStr[] | string, moves?: readonly MoveStr[]): CubeState
  /** Raw position after the hold rotation, a scramble and some moves. */
  pattern(scramble: readonly MoveStr[] | string, moves?: readonly MoveStr[]): PatternData
  blockState(block: BlockId, scramble: readonly MoveStr[] | string, moves?: readonly MoveStr[]): BlockState
  /** The First Block, the common case. */
  fbState(scramble: readonly MoveStr[] | string, moves?: readonly MoveStr[]): BlockState
}

let cached: Promise<Puzzle> | null = null

export function loadPuzzle(): Promise<Puzzle> {
  cached ??= cube3x3x3.kpuzzle().then(makePuzzle)
  return cached
}

function makePuzzle(kpuzzle: KPuzzle): Puzzle {
  const memo = new Map<string, CodeMove>()
  const codeMove = (move: MoveStr): CodeMove => {
    let cm = memo.get(move)
    if (!cm) {
      cm = codeMoveFrom(kpuzzle.algToTransformation(move).transformationData as unknown as TransformationData)
      memo.set(move, cm)
    }
    return cm
  }
  const pattern: Puzzle['pattern'] = (scramble, moves = []) => {
    const s = typeof scramble === 'string' ? scramble : joinAlg(scramble)
    return kpuzzle.defaultPattern().applyAlg(`${HOLD} ${s} ${joinAlg(moves)}`).patternData as unknown as PatternData
  }
  return {
    kpuzzle,
    rotations: buildRotations(codeMove('x'), codeMove('y')),
    frames: buildWholeFrames(codeMove('x'), codeMove('y')),
    solverCodeMoves: SOLVER_MOVES.map(codeMove),
    codeMove,
    pattern,
    cube: (scramble, moves) => readCube(pattern(scramble, moves)),
    blockState: (block, scramble, moves) => blockStateFromPattern(pattern(scramble, moves), BLOCKS[block]),
    fbState: (scramble, moves) => blockStateFromPattern(pattern(scramble, moves)),
  }
}
