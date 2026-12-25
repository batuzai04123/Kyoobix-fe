import { beforeAll, describe, expect, it } from 'vitest'
import {
  FB_PIECES,
  HOLD,
  HOLD_PATTERN,
  SOLVED_COORD,
  SOLVED_FB,
  applyCodeMove,
  blockCoord,
  blockStateFromCoord,
  locatePiece,
  type PatternData,
} from './block'
import { describeChange, readFeatures } from './features'
import {
  REACHABLE_STATES,
  SOLVER_MOVES,
  applySolverMoves,
  buildBlockTables,
  depthHistogram,
  distanceOf,
  randomCoordAtDepth,
  randomSolutionOfLength,
  solveBlock,
  type BlockTables,
} from './blockSolver'
import { appendMove, countMoves, invertAlg, parseAlg } from './moves'
import { loadPuzzle, type Puzzle } from './puzzle'

let puzzle: Puzzle
let tables: BlockTables

beforeAll(async () => {
  puzzle = await loadPuzzle()
  const t0 = performance.now()
  tables = buildBlockTables(puzzle.solverCodeMoves)
  console.log(`tables built in ${Math.round(performance.now() - t0)} ms`)
  console.log('positions by distance:', depthHistogram(tables).join(', '))
}, 120000)

describe('hold', () => {
  it('matches what cubing.js gives for z2', () => {
    const data = puzzle.kpuzzle.defaultPattern().applyAlg(HOLD).patternData as unknown as PatternData
    expect(data.EDGES.pieces).toEqual(HOLD_PATTERN.edgesAt)
    expect(data.CORNERS.pieces).toEqual(HOLD_PATTERN.cornersAt)
    expect(data.CENTERS.pieces).toEqual(HOLD_PATTERN.centersAt)
    expect(data.EDGES.orientation.every((o) => o === 0)).toBe(true)
    expect(data.CORNERS.orientation.every((o) => o === 0)).toBe(true)
  })

  it('block pieces are the red ones with white, green and blue', () => {
    expect(FB_PIECES.map((p) => p.colors.join('-'))).toEqual([
      'white-red',
      'green-red',
      'blue-red',
      'white-green-red',
      'white-red-blue',
    ])
  })

  it('an unscrambled cube has the block solved', () => {
    expect(puzzle.fbState('')).toEqual(SOLVED_FB)
    expect(blockCoord(puzzle.fbState(''))).toBe(SOLVED_COORD)
  })
})

describe('piece tracking', () => {
  it('agrees with cubing.js for random move sequences', () => {
    const all = [...SOLVER_MOVES, 'x', "x'", 'l', "l'", 'y', 'E', 'S', 'u', 'f']
    for (let trial = 0; trial < 60; trial++) {
      const seq = Array.from({ length: 25 }, () => all[Math.floor(Math.random() * all.length)])
      let s = SOLVED_FB
      for (const m of seq) s = applyCodeMove(s, puzzle.codeMove(m))
      const real = puzzle.fbState(seq)
      expect(s.edges).toEqual(real.edges)
      expect(s.corners).toEqual(real.corners)
    }
  })

  it('coordinates round-trip', () => {
    const s = puzzle.fbState("R U F' M r2 B D L'")
    expect(blockStateFromCoord(blockCoord(s))).toEqual(s)
  })

  it('reports where the red sticker is', () => {
    // L carries the bottom-left edge up the back, red still on the left.
    const afterL = locatePiece(puzzle.fbState('L'), FB_PIECES[0])
    expect(afterL.position).toBe('BL')
    expect(afterL.sideFace).toBe('L')
    // After D the same edge is on the front of the bottom layer, red facing front.
    const afterD = locatePiece(puzzle.fbState('D'), FB_PIECES[0])
    expect(afterD.position).toBe('DF')
    expect(afterD.sideFace).toBe('F')
    // F2 lifts the front-bottom-left corner to the top-right-front; its red
    // sticker ends up on the right.
    const corner = locatePiece(puzzle.fbState('F2'), FB_PIECES[3])
    expect(corner.position).toBe('UFR')
    expect(corner.sideFace).toBe('R')
  })
})

describe('solver tables', () => {
  it('reaches every arrangement of the five pieces', () => {
    expect(depthHistogram(tables).reduce((a, b) => a + b, 0)).toBe(REACHABLE_STATES)
    expect(depthHistogram(tables)[0]).toBe(1)
  })

  it('finds shortest solutions that really solve the block', () => {
    for (let trial = 0; trial < 40; trial++) {
      const depth = 1 + (trial % tables.maxDepth)
      const coord = randomCoordAtDepth(tables, depth)
      expect(distanceOf(tables, coord)).toBe(depth)
      const solutions = solveBlock(tables, coord, { slack: 1, limit: 30 })
      expect(solutions.length).toBeGreaterThan(0)
      expect(solutions[0].moves.length).toBe(depth)
      for (const sol of solutions) {
        expect(applySolverMoves(tables, coord, sol.moves)).toBe(SOLVED_COORD)
      }
      // Longer solutions must not be a shortest one with a wasted move added.
      for (const sol of solutions.filter((s) => s.moves.length > depth)) {
        for (let i = 0; i < sol.moves.length; i++) {
          const without = sol.moves.filter((_, j) => j !== i)
          expect(applySolverMoves(tables, coord, without)).not.toBe(SOLVED_COORD)
        }
      }
      const spellings = solutions.map((s) => s.moves.join(' '))
      expect(new Set(spellings).size).toBe(spellings.length)
    }
  })

  it('table moves agree with cubing.js', () => {
    const seq = parseAlg("r U' M2 F R' D B2 L U2 M' r'")
    const viaTables = applySolverMoves(tables, SOLVED_COORD, seq)
    expect(viaTables).toBe(blockCoord(puzzle.fbState(seq)))
  })

  it('a scramble made from a longer solution has the intended distance', () => {
    for (let depth = 1; depth <= 6; depth++) {
      const coord = randomCoordAtDepth(tables, depth)
      const path = randomSolutionOfLength(tables, coord, depth + 2) ?? randomSolutionOfLength(tables, coord, depth + 1)
      expect(path).not.toBeNull()
      const scramble = invertAlg(path as string[])
      expect(blockCoord(puzzle.fbState(scramble))).toBe(coord)
    }
  })
})

describe('reading a position', () => {
  const features = (alg: string) => readFeatures(puzzle.fbState(alg), puzzle.rotations)

  it('solved block', () => {
    const f = features('')
    expect(f.done).toBe(true)
    expect(f.chunks.block).toBe('home')
  })

  it('R, U and M turns never touch a finished block', () => {
    expect(features("R U M' r U2 R' M2").done).toBe(true)
  })

  it('an L turn keeps the block in one piece against the centre', () => {
    const f = features('L')
    expect(f.done).toBe(false)
    expect(f.solvedCount).toBe(0)
    expect(f.chunks.block).toBe('joined')
    expect(f.blockOnLeft).toBe(true)
  })

  it('F takes the front pair out and keeps the back square home', () => {
    const f = features('F')
    expect(f.chunks.backSquare).toBe('home')
    expect(f.chunks.frontPair).toBe('joined')
    expect(f.chunks.frontSquare).toBe('apart')
    expect(f.solvedCount).toBe(3)
  })

  it('describes putting the front pair back', () => {
    const notes = describeChange(features('F'), features("F F'"))
    expect(notes).toEqual(['First Block finished'])
    const out = describeChange(features(''), features('F'))
    expect(out[0]).toMatch(/out of the way/)
  })

  it('a rotation that moves the red centre is flagged', () => {
    expect(features('y').centerHome).toBe(false)
    expect(features('x').centerHome).toBe(true)
  })
})

describe('move helpers', () => {
  it('merges turns of the same layer', () => {
    expect(appendMove(['R'], 'R')).toEqual(['R2'])
    expect(appendMove(['R'], "R'")).toEqual([])
    expect(appendMove(['R2'], 'R')).toEqual(["R'"])
    expect(appendMove(['R'], 'r')).toEqual(['R', 'r'])
  })
  it('inverts and counts', () => {
    expect(invertAlg(parseAlg("R U2 M' x"))).toEqual(["x'", 'M', 'U2', "R'"])
    expect(countMoves(parseAlg("x2 R U M' y"))).toBe(3)
  })
})

describe('beginner route', () => {
  it('solves the block in three stages', async () => {
    const { beginnerRoutes, buildRouteTables } = await import('./blockSolver')
    const rt = buildRouteTables(puzzle.solverCodeMoves)
    for (let trial = 0; trial < 30; trial++) {
      const coord = tables.order[Math.floor(Math.random() * tables.order.length)]
      const routes = beginnerRoutes(tables, rt, blockStateFromCoord(coord))
      expect(routes.length).toBeGreaterThanOrEqual(1)
      for (const route of routes) {
        expect(route.stages.length).toBe(3)
        expect(applySolverMoves(tables, coord, route.stages.flatMap((s) => s.moves))).toBe(SOLVED_COORD)
        expect(applySolverMoves(tables, coord, route.moves)).toBe(SOLVED_COORD)
        expect(route.moves.length).toBeGreaterThanOrEqual(distanceOf(tables, coord))
      }
    }
  })
})

describe('full-cube scrambles', () => {
  it('put the block pieces exactly where asked', async () => {
    const { fullScrambleFor } = await import('./scramble')
    for (const depth of [2, 5, 7]) {
      const coord = randomCoordAtDepth(tables, depth)
      const scramble = await fullScrambleFor(puzzle, blockStateFromCoord(coord))
      expect(scramble.length).toBeGreaterThan(10)
      expect(blockCoord(puzzle.fbState(scramble))).toBe(coord)
    }
  }, 60000)
})
