import type { BlockId, PieceId } from '../cube/block'
import type { BlockRoute, BlockSolution } from '../cube/blockSolver'

export type SolverRequest =
  | { id: number; type: 'init'; block: BlockId }
  | { id: number; type: 'analyze'; coord: number; slack: number; limit: number }
  | { id: number; type: 'distances'; coords: number[] }
  | { id: number; type: 'randomCase'; depth: number | null; pad: number; home?: PieceId[]; prepare?: boolean }
  | { id: number; type: 'finishes'; coords: number[]; after: string }
  | { id: number; type: 'plusEdge'; coord: number; edge: number; limit: number }

export interface SolverReply {
  id: number
  result?: unknown
  error?: string
  progress?: number
}

export interface SolverInfo {
  /** histogram[d] = how many block positions are exactly d moves from solved. */
  histogram: number[]
  maxDepth: number
  buildMs: number
}

export interface Analysis {
  distance: number
  /** Shortest solutions first, then ones a move longer. */
  solutions: BlockSolution[]
  /** The staged way the lessons teach: bottom edge, square, last pair. */
  routes: BlockRoute[]
}

export interface RandomCase {
  coord: number
  distance: number
  /** Short scramble that only cares about the block pieces. */
  scramble: string[]
}
