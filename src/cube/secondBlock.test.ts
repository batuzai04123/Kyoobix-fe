import { beforeAll, describe, expect, it } from 'vitest'
import type { SolverClient } from '../solver/client'
import {
  FIRST_BLOCK,
  PIECE,
  SECOND_BLOCK,
  blockCoord,
  blockStateFromCoord,
  type BlockDef,
} from './block'
import {
  REACHABLE,
  beginnerRoutes,
  buildBlockTables,
  buildRouteTables,
  depthHistogram,
  distanceOf,
  randomCoordAtDepth,
  randomCoordWith,
  solveBlock,
  solveWithBottomRight,
  type BlockTables,
} from './blockSolver'
import { planSolve, type CoachTools } from './coach'
import { buildLseTables } from './lse'
import { invertAlg, moveFamily, parseAlg } from './moves'
import { loadPuzzle, type Puzzle } from './puzzle'
import { fullScrambleFor, randomFullScramble } from './scramble'
import { readProgress, splitSolve } from './whole'

let puzzle: Puzzle
let sb: BlockTables
let fb: BlockTables

/** Stands in for the worker, which does not exist outside a browser. */
function local(t: BlockTables, block: BlockDef): SolverClient {
  const rt = buildRouteTables(puzzle.solverCodeMoves, block)
  return {
    analyze: async (coord: number, slack: number, limit: number) => ({
      distance: distanceOf(t, coord),
      solutions: solveBlock(t, coord, { slack, limit }),
      routes: beginnerRoutes(t, rt, blockStateFromCoord(coord)),
    }),
  } as unknown as SolverClient
}

beforeAll(async () => {
  puzzle = await loadPuzzle()
  sb = buildBlockTables(puzzle.solverCodeMoves, undefined, SECOND_BLOCK)
  fb = buildBlockTables(puzzle.solverCodeMoves)
}, 60000)

const sbCoord = (scramble: string[], moves: string[] = []) => blockCoord(puzzle.blockState('sb', scramble, moves))

describe('second block', () => {
  it('has the right pieces', () => {
    expect(SECOND_BLOCK.pieces.map((p) => [...p.colors].sort().join('-'))).toEqual([
      'orange-white',
      'green-orange',
      'blue-orange',
      'green-orange-white',
      'blue-orange-white',
    ])
    expect(puzzle.blockState('sb', '')).toEqual(SECOND_BLOCK.solved)
  })

  it('reaches every arrangement; none is more than 14 moves away', () => {
    const h = depthHistogram(sb)
    expect(h.reduce((a, b) => a + b)).toBe(REACHABLE.sb)
    expect(sb.maxDepth).toBe(14)
    const mean = h.reduce((a, n, d) => a + n * d, 0) / REACHABLE.sb
    expect(mean).toBeCloseTo(9.96, 2)
  })

  it('solves it on the real cube without touching the first block', () => {
    for (let d = 1; d <= 12; d++) {
      const coord = randomCoordAtDepth(sb, d)
      const [best] = solveBlock(sb, coord)
      expect(best.moves.length).toBe(d)
      expect(best.moves.every((m) => ['U', 'R', 'M', 'r'].includes(moveFamily(m)))).toBe(true)
      const scramble = invertAlg(best.moves)
      expect(sbCoord(scramble)).toBe(coord)
      expect(readProgress(puzzle.cube(scramble), puzzle.frames).fb).toBe(true)
      expect(readProgress(puzzle.cube(scramble, best.moves), puzzle.frames).sb).toBe(true)
    }
  })

  it('last-pair drills leave the rest of the block home', () => {
    for (let i = 0; i < 20; i++) {
      const s = blockStateFromCoord(randomCoordWith(sb, ['DR', 'DRB', 'BR']))
      expect(s.edges[0]).toBe(PIECE.DR.homePosition * 2)
      expect(s.edges[2]).toBe(PIECE.BR.homePosition * 2)
      expect(s.corners[1]).toBe(PIECE.DRB.homePosition * 3)
    }
  })

  it('whole-cube scrambles keep the first block and place the second as asked', async () => {
    const coord = randomCoordAtDepth(sb, 7)
    const scramble = await fullScrambleFor(puzzle, blockStateFromCoord(coord), 'sb')
    expect(sbCoord(scramble)).toBe(coord)
    expect(readProgress(puzzle.cube(scramble), puzzle.frames).fb).toBe(true)
  }, 30000)
})

describe('first block with the bottom-right edge', () => {
  it('is solved together, never in fewer moves than the block alone', () => {
    for (let i = 0; i < 6; i++) {
      const coord = randomCoordAtDepth(fb, 4 + (i % 3))
      const scramble = invertAlg(solveBlock(fb, coord)[0].moves)
      const edge = puzzle.blockState('sb', scramble).edges[0]
      const found = solveWithBottomRight(fb, puzzle.solverCodeMoves, coord, edge)
      expect(found.length).toBeGreaterThan(0)
      expect(found[0].moves.length).toBeGreaterThanOrEqual(distanceOf(fb, coord))
      expect(puzzle.fbState(scramble, found[0].moves)).toEqual(FIRST_BLOCK.solved)
      expect(puzzle.blockState('sb', scramble, found[0].moves).edges[0]).toBe(PIECE.DR.homePosition * 2)
    }
  }, 30000)
})

describe('whole solves', () => {
  it('the coach solves random scrambles in both styles, and the splitter finds the same steps', async () => {
    const tools: CoachTools = {
      puzzle,
      fb: local(fb, FIRST_BLOCK),
      sb: local(sb, SECOND_BLOCK),
      lse: buildLseTables(puzzle.codeMove),
    }
    for (let i = 0; i < 40; i++) {
      const scramble = await randomFullScramble()
      const plans = await planSolve(tools, scramble, i % 2 ? 'short' : 'route')
      const moves = plans.flatMap((p) => p.moves)
      expect(readProgress(puzzle.cube(scramble, moves), puzzle.frames).solved).toBe(true)
      for (const p of plans) {
        expect(p.chunks.flatMap((c) => c.moves)).toEqual(p.moves)
        // Never two turns of the same layer in a row.
        p.moves.forEach((m, n) => n > 0 && expect(moveFamily(m)).not.toBe(moveFamily(p.moves[n - 1])))
      }

      const states = [...Array(moves.length + 1).keys()].map((n) => puzzle.cube(scramble, moves.slice(0, n)))
      const split = splitSolve(states, puzzle.frames)
      expect(split.solved).toBe(moves.length)
      expect(split.sb).not.toBeNull()
      expect(split.fb!).toBeLessThanOrEqual(split.sb!)
      const upTo = (step: string) => plans.slice(0, plans.findIndex((p) => p.step === step) + 1).flatMap((p) => p.moves).length
      expect(split.sb).toBe(upTo('sb'))
    }
  }, 60000)

  it('splits a solve made in another colour and with rotations', () => {
    // The same solve, held differently from the start: only the names change.
    const solve = parseAlg("R U R' U R U2 R' M2 U M2 U2 M2 U M2")
    const scramble = invertAlg(solve)
    const held = [...scramble, 'x', 'y']
    const states = [...Array(3).keys()].map((n) => puzzle.cube(held, ["y'", "x'"].slice(0, n)))
    const split = splitSolve(states, puzzle.frames)
    expect(split.fb).toBe(0)
    expect(split.sb).toBe(0)
    expect(split.solved).toBeNull()
  })

  it('finds the same steps when the solve is written from the other side', async () => {
    const tools: CoachTools = {
      puzzle,
      fb: local(fb, FIRST_BLOCK),
      sb: local(sb, SECOND_BLOCK),
      lse: buildLseTables(puzzle.codeMove),
    }
    const scramble = await randomFullScramble()
    const moves = (await planSolve(tools, scramble, 'route')).flatMap((p) => p.moves)
    const other: Record<string, string> = { R: 'L', L: 'R', F: 'B', B: 'F', U: 'U', D: 'D', r: 'l', M: 'M' }
    const turned = moves.map((m) => {
      const f = moveFamily(m)
      // Seen from behind, the middle slice turns the other way.
      return f === 'M' ? invertAlg([m])[0] : other[f] + m.slice(1)
    })
    const split = (start: string[], seq: string[]) =>
      splitSolve([...Array(seq.length + 1).keys()].map((n) => puzzle.cube(start, seq.slice(0, n))), puzzle.frames)
    expect(split([...scramble, 'y2'], turned)).toEqual(split(scramble, moves))
  }, 60000)
})
