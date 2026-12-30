import { beforeAll, describe, expect, it } from 'vitest'
import { positionVector, turnPath } from './arrows'
import { CORNER_POSITIONS, EDGE_POSITIONS, PIECE, applyCodeMove, blockCoord, blockStateFromCoord } from './block'
import { SOLVER_MOVES, buildBlockTables, randomCoordAtDepth, solveBlock, type BlockTables } from './blockSolver'
import { easiestToSee, explain, partName } from './insight'
import { loadPuzzle, type Puzzle } from './puzzle'

let puzzle: Puzzle
let t: BlockTables

/** Repeatable "random" numbers. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

beforeAll(async () => {
  puzzle = await loadPuzzle()
  t = buildBlockTables(puzzle.solverCodeMoves)
})

describe('explaining a solution', () => {
  it('finds, for every join, a part that travels and a part that waits', () => {
    const random = seeded(7)
    for (let depth = 1; depth <= 9; depth++) {
      for (let k = 0; k < 12; k++) {
        const start = blockStateFromCoord(randomCoordAtDepth(t, depth, random))
        for (const { moves } of solveBlock(t, blockCoord(start), { slack: 1, limit: 6 })) {
          const steps = explain(puzzle, start, moves)
          expect(steps.flatMap((s) => s.turns.map((x) => x.move))).toEqual(moves)
          let state = start
          const finished = new Set<string>()
          for (const step of steps) {
            // Whatever an earlier step finished is still shown in every later one.
            const shown: string[] = [...step.pieces, ...step.built.flatMap((p) => p.pieces)]
            for (const id of finished) expect(shown).toContain(id)
            step.pieces.forEach((id) => finished.add(id))
            const codes = step.parts.map((p) => p.pieces)
            step.turns.forEach((turn, i) => {
              const next = applyCodeMove(state, puzzle.codeMove(turn.move))
              const moved = codes.filter((ids) => ids.some((id) => read(state, id) !== read(next, id)))
              // A part never breaks up on its way.
              for (const ids of moved) expect(ids.every((id) => read(state, id) !== read(next, id))).toBe(true)
              if (i === step.turns.length - 1) {
                expect(moved.length).toBeGreaterThan(0)
                if (codes.length > 1 && step.joins > 0) expect(moved.length).toBeLessThan(codes.length)
              }
              expect(turn.arrows.length).toBeGreaterThan(0)
              expect(`${turn.why} ${turn.also || '-'} ${step.summary} ${step.goal}`).not.toMatch(/undefined|NaN|Infinity| {2}|\.\./)
              state = next
            })
          }
          expect(state).toMatchObject({ edges: [14, 18, 22], corners: [15, 18] })
        }
      }
    }
  })

  it('picks one of the solutions it was given', () => {
    const start = blockStateFromCoord(randomCoordAtDepth(t, 5, seeded(3)))
    const all = solveBlock(t, blockCoord(start), { slack: 1, limit: 16 }).map((s) => s.moves)
    expect(all).toContain(easiestToSee(puzzle, start, all))
  })

  it('does not undo a join when there is another way', () => {
    // From a real session: 7 moves away, with a corner and an edge joined by luck.
    const start = puzzle.fbState("L U R2 B D' B' U R F2".split(' '))
    const all = solveBlock(t, blockCoord(start), { slack: 1, limit: 60 }).map((s) => s.moves)
    const picked = easiestToSee(puzzle, start, all) as string[]
    expect(explain(puzzle, start, picked).some((s) => s.turns.some((x) => x.splits))).toBe(false)
    // The route that does undo it says so.
    const route = explain(puzzle, start, "F' D2 L' U D F B2".split(' '))
    expect(route.flatMap((s) => s.turns).filter((x) => x.why.includes('separates the')).length).toBe(1)
  })

  it('says what a turn is for when its own step works without it', () => {
    const start = puzzle.fbState("B' F2 L2 U M r' U2 L F2".split(' '))
    const steps = explain(puzzle, start, "B2 M2 R F2 R' D R B'".split(' '))
    const square = steps[2]
    expect(square.goal).toBe('Make the front square')
    expect(square.summary).toBe("R' prepares the back pair. Then D joins the front-bottom pair to the green-red edge.")
    expect(square.turns.map((x) => x.ahead)).toEqual([true, false])
    expect(square.later).toEqual(['BL', 'DLB'])
    expect(square.turns[0].why).toBe(
      'This turn is not for the front square. It prepares the back pair. ' +
        'The white-red-blue corner goes from the bottom-back-right to the top-back-right. Now D will not move it. ' +
        'The blue-red edge goes from the front-right to the bottom-right. Then D brings it to the bottom-back.',
    )
    expect(steps[3].turns[0].why).toContain("Now the white-red-blue corner is back where it was before R' in step 3.")
    // Turns that the step does need are still described as before.
    expect(steps[1].summary).toBe('R gets the pieces ready. Then F2 puts the green-red edge in place.')
  })

  it('names every part that can occur', () => {
    expect(partName('fb', ['FL', 'DLF', 'DL', 'DLB'])).toBe('block without the blue-red edge')
    expect(partName('fb', ['FL', 'DLF'])).toBe('front pair')
  })
})

describe('arrows', () => {
  it('end where the piece really goes', () => {
    for (const move of SOLVER_MOVES) {
      const cm = puzzle.codeMove(move)
      for (const [names, table, n] of [[EDGE_POSITIONS, cm.edge, 2], [CORNER_POSITIONS, cm.corner, 3]] as const) {
        names.forEach((from, i) => {
          if (table[i * n] === i * n) return
          const to = positionVector(names[Math.floor(table[i * n] / n)])
          const end = turnPath(from, move).at(-1) as number[]
          // Same direction from the axis, a little further out.
          end.forEach((x, axis) => expect(Math.sign(Math.round(x * 10)) === Math.sign(to[axis])).toBe(true))
        })
      }
    }
  })
})

const read = (s: { edges: readonly number[]; corners: readonly number[] }, id: keyof typeof PIECE) =>
  (PIECE[id].kind === 'edge' ? s.edges : s.corners)[PIECE[id].slot]
