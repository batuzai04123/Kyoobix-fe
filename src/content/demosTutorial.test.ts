import { beforeAll, describe, expect, it } from 'vitest'
import { BLOCKS, FB_PIECES, SB_PIECES, locatePiece, type BlockId } from '../cube/block'
import { cornerStickers, cornersOriented, cornersSolved, topCorners, type TopCorners } from '../cube/cmll'
import { SOLVE_STEPS, currentStep, type SolveStep } from '../cube/coach'
import { readFeatures } from '../cube/features'
import { lseFromCube, meets, readOrientation, type LseState } from '../cube/lse'
import { parseAlg } from '../cube/moves'
import { loadPuzzle, type Puzzle } from '../cube/puzzle'
import { readProgress } from '../cube/whole'
import { PLACE_ALGS, TWIST_ALGS } from './cmll'
import { TUTORIAL_SOLVE } from './demosTutorial'

let puzzle: Puzzle
beforeAll(async () => {
  puzzle = await loadPuzzle()
})

/** The moves of the first n notes of a part, and then some more. */
const upTo = (step: SolveStep, n: number, more = '') => [
  ...TUTORIAL_SOLVE[step].steps.slice(0, n).flatMap((s) => parseAlg(s.alg)),
  ...parseAlg(more),
]
const block = (step: BlockId, n: number, more = '') => puzzle.blockState(step, TUTORIAL_SOLVE[step].scramble, upTo(step, n, more))
const features = (step: BlockId, n: number, more = '') => readFeatures(block(step, n, more), puzzle.rotations, BLOCKS[step])
const where = (step: BlockId, id: string, n: number, more = '') => {
  const loc = locatePiece(block(step, n, more), [...FB_PIECES, ...SB_PIECES].find((p) => p.id === id)!)
  return `${loc.position}/${loc.sideFace}`
}
const corners = (n: number) => topCorners(puzzle.cube(TUTORIAL_SOLVE.cmll.scramble, upTo('cmll', n))) as TopCorners
const PLACE = ['UF', 'UR', 'UB', 'UL', 'DF', 'DR', 'DB']
const edges = (n: number, more = '') => lseFromCube(puzzle.cube(TUTORIAL_SOLVE.lse.scramble, upTo('lse', n, more))) as LseState
const places = (s: LseState) => Object.fromEntries(['UF', 'UR', 'UB', 'UL', 'DF', 'DB'].map((id, i) => [id, PLACE[s.edges[i] >> 1]]))
const bad = (s: LseState) => {
  const o = readOrientation(s)
  return [...o.badTop, ...o.badBottom].map((p) => PLACE[p]).join(' ')
}

describe('the solve on the tutorial page', () => {
  it('goes through the four steps and ends with a solved cube', () => {
    for (const step of SOLVE_STEPS) {
      const part = TUTORIAL_SOLVE[step]
      const all = upTo(step, part.steps.length)
      expect(part.title).toContain(`(${all.length} moves)`)
      expect(currentStep(puzzle, parseAlg(part.scramble), []), step).toBe(step)
      const next = SOLVE_STEPS[SOLVE_STEPS.indexOf(step) + 1] ?? null
      expect(currentStep(puzzle, parseAlg(part.scramble), all), step).toBe(next)
    }
    const end = puzzle.cube(TUTORIAL_SOLVE.lse.scramble, upTo('lse', 6))
    expect(readProgress(end, puzzle.frames).solved).toBe(true)
  })

  it('First Block notes', () => {
    expect(where('fb', 'DL', 0)).toBe('BL/L')
    expect(features('fb', 0).chunks.backPair).toBe('joined')
    expect(features('fb', 1).solved.DL).toBe(true)
    expect(where('fb', 'FL', 1)).toBe('FR/R')
    expect(where('fb', 'DLF', 1)).toBe('DBR/R')
    expect(where('fb', 'DLF', 1, 'B2')).toBe('UBL/L')
    expect(where('fb', 'DLF', 1, 'B2 U2')).toBe('UFR/R')
    expect(features('fb', 1, 'B2 U2').chunks.frontPair).toBe('joined')
    expect(where('fb', 'BL', 1, 'B2 U2')).toBe('UB/U')
    expect(features('fb', 2).chunks.frontSquare).toBe('home')
    expect(features('fb', 3).done).toBe(true)
  })

  it('Second Block notes', () => {
    expect(where('sb', 'DR', 0)).toBe('UB/U')
    expect(where('sb', 'DR', 0, "r'")).toBe('UF/F')
    expect(where('sb', 'DR', 0, "r' U'")).toBe('UR/R')
    expect(features('sb', 1).solved.DR).toBe(true)
    expect(features('sb', 1).chunks.backPair).toBe('joined')
    expect(where('sb', 'BR', 1, 'U')).toBe('UB/U')
    expect(where('sb', 'BR', 1, "U r'")).toBe('UF/F')
    expect(where('sb', 'DR', 1, "U r'")).toBe('BR/R')
    expect(features('sb', 1, "U r' U'").chunks.backSquare).toBe('joined')
    expect(features('sb', 2).chunks.backSquare).toBe('home')
    expect(where('sb', 'DRF', 2, 'U2')).toBe('UFR/U')
    expect(where('sb', 'FR', 2, 'U2')).toBe('UB/B')
    expect(features('sb', 2, 'U2 R').chunks.frontPair).toBe('joined')
    expect(where('sb', 'DR', 2, 'U2 R')).toBe('FR/R')
    expect(features('sb', 3).done).toBe(true)
  })

  it('top corner notes', () => {
    const yellowOnTop = (n: number) => Object.entries(cornerStickers(corners(n))).filter(([, s]) => s.U === 'yellow').map(([place]) => place)
    expect(yellowOnTop(0)).toHaveLength(1)
    expect(yellowOnTop(1)).toEqual(['ULF'])
    expect(cornerStickers(corners(1)).UFR.F).toBe('yellow')
    expect(TUTORIAL_SOLVE.cmll.steps[1].alg).toBe(TWIST_ALGS.find((t) => t.group === 's')!.alg)
    expect(cornersOriented(corners(2))).toBe(true)
    expect([cornerStickers(corners(2)).UFR.R, cornerStickers(corners(2)).URB.R]).toEqual(['green', 'green'])
    expect([cornerStickers(corners(3)).ULF.L, cornerStickers(corners(3)).UBL.L]).toEqual(['green', 'green'])
    expect(TUTORIAL_SOLVE.cmll.steps[3].alg).toBe(PLACE_ALGS.find((p) => p.id === 'adjacent')!.alg)
    expect(cornersSolved(corners(4))).toBe(true)
    expect(edges(0).turn).toBe(2)
  })

  it('last six edges notes', () => {
    expect(bad(edges(0))).toBe('UF UB UL DF')
    expect(bad(edges(1))).toBe('UF UR UL DF')
    expect(meets('4a', edges(2))).toBe(true)
    expect(places(edges(2))).toMatchObject({ UR: 'DB', UL: 'UL' })
    expect(places(edges(3))).toMatchObject({ UR: 'DB', UL: 'UF' })
    expect(places(edges(3, 'M'))).toMatchObject({ UR: 'UB', UL: 'DF' })
    expect(places(edges(3, 'M U2'))).toMatchObject({ UR: 'UF' })
    expect(places(edges(4))).toMatchObject({ UR: 'UB', UL: 'UF' })
    expect(meets('4b', edges(4))).toBe(true)
    expect(new Set([places(edges(5)).UL, places(edges(5)).UR])).toEqual(new Set(['UL', 'UR']))
    expect(places(edges(5))).toMatchObject({ UF: 'DF', DF: 'UF' })
    expect(edges(5).turn).toBe(2)
    expect(meets('4c', edges(6))).toBe(true)
  })
})
