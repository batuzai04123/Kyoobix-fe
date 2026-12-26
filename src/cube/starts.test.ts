import { beforeAll, describe, expect, it } from 'vitest'
import { applyCodeMove, blockCoord, type BlockState } from './block'
import { SOLVER_MOVES, buildBlockTables, distanceOf, type BlockTables } from './blockSolver'
import { readFeatures } from './features'
import { loadPuzzle, type Puzzle } from './puzzle'
import { byEase, findStarts } from './starts'

let puzzle: Puzzle
let t: BlockTables
beforeAll(async () => {
  puzzle = await loadPuzzle()
  t = buildBlockTables(puzzle.solverCodeMoves)
})

const play = (s: BlockState, moves: readonly string[]) => moves.reduce((x, m) => applyCodeMove(x, puzzle.codeMove(m)), s)
const rate = (s: BlockState) =>
  findStarts(puzzle, s).map((x) => ({ ...x, total: x.turns + Math.min(...x.paths.map((p) => distanceOf(t, blockCoord(play(s, p))))) }))

describe('where to start', () => {
  it('finds the pair that needs the fewest turns', () => {
    const s = puzzle.fbState("D' r' U' B2 r' F' L' M2 U'".split(' '))
    const starts = rate(s).sort(byEase)
    expect(starts.map((x) => [x.name, x.turns, x.total])).toEqual([
      ['front-bottom pair', 2, 8],
      ['back-bottom pair', 3, 8],
      ['back pair', 3, 9],
      ['front pair', 3, 10],
    ])
  })

  it('gives turns that really join the pair, and pays off on average', () => {
    let seed = 9
    const random = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296
    let best = 0
    let easy = 0
    let all = 0
    const n = 400
    for (let i = 0; i < n; i++) {
      const s = play(puzzle.fbState([]), Array.from({ length: 40 }, () => SOLVER_MOVES[Math.floor(random() * SOLVER_MOVES.length)]))
      const starts = rate(s)
      for (const x of starts) {
        expect(x.turns).toBeLessThanOrEqual(4)
        for (const p of x.paths) {
          const f = readFeatures(play(s, p), puzzle.rotations).frames
          expect(p.length).toBe(x.turns)
          expect(f[x.pieces[0]]).toBe(f[x.pieces[1]])
        }
      }
      const least = Math.min(...starts.map((x) => x.turns))
      const easiest = starts.filter((x) => x.turns === least)
      best += distanceOf(t, blockCoord(s)) / n
      easy += easiest.reduce((a, x) => a + x.total, 0) / easiest.length / n
      all += starts.reduce((a, x) => a + x.total, 0) / 4 / n
    }
    expect(easy - best).toBeLessThan(0.8)
    expect(easy).toBeLessThan(all)
  })
})
