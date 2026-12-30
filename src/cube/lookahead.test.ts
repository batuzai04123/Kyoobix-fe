import { beforeAll, describe, expect, it } from 'vitest'
import { PIECE, applyCodeMove, blockCoord, blockStateFromCoord, type BlockState, type PieceId } from './block'
import {
  buildBlockTables,
  distanceOf,
  finishAfter,
  randomCoordAtDepth,
  randomCoordToPrepare,
  solveBlock,
  type BlockTables,
} from './blockSolver'
import { readFeatures } from './features'
import { explain } from './insight'
import { bestWay, lookAhead, preparedFirst, saving, type FindFinishes } from './lookahead'
import { moveFamily } from './moves'
import { loadPuzzle, type Puzzle } from './puzzle'

let puzzle: Puzzle
let t: BlockTables
const finishes: FindFinishes = async (coords, after) => coords.map((c) => finishAfter(t, c, after))

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}
const run = (s: BlockState, moves: readonly string[]) => moves.reduce((x, m) => applyCodeMove(x, puzzle.codeMove(m)), s)
const codeOf = (s: BlockState, id: PieceId) => (PIECE[id].kind === 'edge' ? s.edges : s.corners)[PIECE[id].slot]
const alg = (text: string) => text.split(' ')

beforeAll(async () => {
  puzzle = await loadPuzzle()
  t = buildBlockTables(puzzle.solverCodeMoves)
})

describe('looking ahead before a join', () => {
  const start = () => puzzle.fbState(alg("B' F2 L2 U M r' U2 L F2"))

  it('compares the free turns before the square', async () => {
    const looks = await lookAhead(puzzle, finishes, start(), alg("B2 M2 R F2 R' D R B'"))
    expect(looks).toHaveLength(1)
    const [look] = looks
    expect(look).toMatchObject({ step: 2, at: 4, whole: 'front square', join: 'D', later: ['BL', 'DLB'], free: ['U', 'R'], useful: ['R'] })
    expect(look.ways.map((w) => [w.turns.join(' '), w.total, w.used])).toEqual([
      ['D', 5, false],
      ["R' D", 4, true],
      ['R D', 5, false],
      ['R2 D', 6, false],
    ])
    expect(look.ways[1].finish).toEqual(['R', "B'"])
    expect(saving(look)).toBe(0)
  })

  it('finds the turn that a finished solve could have used', async () => {
    const [look] = await lookAhead(puzzle, finishes, start(), alg("B2 M2 R F2 D R B2 U' B"))
    expect(look.ways.find((w) => w.used)?.turns).toEqual(['D'])
    expect(bestWay(look).turns).toEqual(["R'", 'D'])
    expect(saving(look)).toBe(1)
  })

  it('lists only ways that make the same thing and finish the block', async () => {
    const random = seeded(5)
    let seen = 0
    for (let depth = 4; depth <= 8; depth++) {
      for (let k = 0; k < 8; k++) {
        const from = blockStateFromCoord(randomCoordAtDepth(t, depth, random))
        for (const { moves } of solveBlock(t, blockCoord(from), { slack: 1, limit: 6 })) {
          const steps = explain(puzzle, from, moves)
          for (const look of await lookAhead(puzzle, finishes, from, moves)) {
            seen++
            const before = run(from, moves.slice(0, look.at))
            const built = (['DL', 'FL', 'BL', 'DLF', 'DLB'] as PieceId[]).filter((id) => !look.later.includes(id))
            const goal = run(before, steps[look.step].turns.map((x) => x.move))
            expect(look.ways[0].first).toEqual([])
            expect(look.ways.length).toBeLessThanOrEqual(5)
            expect(look.ways.filter((w) => w.used).map((w) => w.turns)).toEqual([steps[look.step].turns.map((x) => x.move)])
            for (const way of look.ways) {
              const after = run(before, way.turns)
              for (const id of built) expect(codeOf(after, id)).toBe(codeOf(goal, id))
              expect(readFeatures(run(after, way.finish), puzzle.rotations).done).toBe(true)
              expect(way.total).toBe(way.turns.length + way.finish.length)
              if (way.finish.length > 0) expect(moveFamily(way.finish[0])).not.toBe(moveFamily(look.join))
            }
          }
        }
      }
    }
    expect(seen).toBeGreaterThan(20)
  })

  it('makes practice positions where another turn before the square is the shortest way', () => {
    const random = seeded(9)
    for (let k = 0; k < 200; k++) {
      const from = blockStateFromCoord(randomCoordToPrepare(t, random))
      const least = distanceOf(t, blockCoord(from))
      const square = (moves: string[]) => {
        const { chunks } = readFeatures(run(from, moves), puzzle.rotations)
        return chunks.frontSquare === 'home' || chunks.backSquare === 'home'
      }
      const turns = (families: string[]) => families.flatMap((f) => [f, `${f}'`, `${f}2`])
      const left = (moves: string[]) => distanceOf(t, blockCoord(run(from, moves)))
      const joins = turns(['F', 'B', 'D'])
      // The guide of this level needs one of these to show.
      const shown = solveBlock(t, blockCoord(from), { limit: 60 }).map((s) => preparedFirst(puzzle, from, s.moves)).filter((m) => m !== null)
      expect(shown.length).toBeGreaterThan(0)
      for (const moves of shown) {
        expect(square(moves.slice(0, 2))).toBe(true)
        expect(readFeatures(run(from, moves), puzzle.rotations).done).toBe(true)
      }
      expect(square([])).toBe(false)
      expect(joins.some((j) => square([j]))).toBe(true)
      expect(joins.some((j) => turns(['R', 'U']).some((m) => square([m, j]) && 2 + left([m, j]) === least && left([m, j]) <= 2))).toBe(true)
    }
  })

  it('backs the numbers in the lesson: 64 of 420 positions', () => {
    const solved = blockStateFromCoord(t.solved)
    const free = ['R', "R'", 'R2', 'U', "U'", 'U2']
    let all = 0
    let shorter = 0
    for (let edge = 0; edge < 24; edge++) {
      for (let corner = 0; corner < 24; corner++) {
        const done: BlockState = { ...solved, edges: [solved.edges[0], solved.edges[1], edge], corners: [solved.corners[0], corner] }
        const taken = (a: number, b: number, n: number) => Math.floor(a / n) === Math.floor(b / n)
        if (taken(edge, solved.edges[0], 2) || taken(edge, solved.edges[1], 2) || taken(corner, solved.corners[0], 3)) continue
        const from = run(done, ["D'"])
        const left = (moves: string[]) => moves.length + distanceOf(t, blockCoord(run(from, moves)))
        all++
        if (free.some((m) => left([m, 'D']) < left(['D']))) shorter++
      }
    }
    expect([shorter, all]).toEqual([64, 420])
  })
})
