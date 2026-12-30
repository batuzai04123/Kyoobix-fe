import { beforeAll, describe, expect, it } from 'vitest'
import { FB_PIECES, locatePiece } from '../cube/block'
import { annotate } from '../cube/annotate'
import { readFeatures } from '../cube/features'
import { parseAlg } from '../cube/moves'
import { loadPuzzle, type Puzzle } from '../cube/puzzle'
import * as demos from './demos'

let puzzle: Puzzle
beforeAll(async () => {
  puzzle = await loadPuzzle()
})

const features = (scramble: string, moves: string[] = []) =>
  readFeatures(puzzle.fbState(scramble, moves), puzzle.rotations)
const where = (scramble: string, moves: string[], id: string) => {
  const def = FB_PIECES.find((p) => p.id === id)!
  const loc = locatePiece(puzzle.fbState(scramble, moves), def)
  return `${loc.position}/${loc.sideFace}`
}
const upTo = (d: demos.DemoDef, steps: number) => d.steps.slice(0, steps).flatMap((s) => parseAlg(s.alg))

describe('lesson demos', () => {
  it('every demo starts unsolved and ends with the block finished', () => {
    for (const d of demos.ALL_DEMOS) {
      expect(features(d.scramble).done, `${d.title} should start unsolved`).toBe(false)
      const all = d.steps.flatMap((s) => parseAlg(s.alg))
      expect(features(d.scramble, all).done, `${d.title} should end solved`).toBe(true)
      // No step may leave the block finished early.
      for (let i = 1; i < d.steps.length; i++) {
        expect(features(d.scramble, upTo(d, i)).done, `${d.title} step ${i}`).toBe(false)
      }
    }
  })

  it('back-square-first solve does what its notes say', () => {
    const d = demos.ROUTE_BACK_FIRST
    expect(where(d.scramble, [], 'DL')).toBe('DB/D')
    expect(where(d.scramble, ['r'], 'DL')).toBe('DF/F')
    expect(features(d.scramble, upTo(d, 1)).solved.DL).toBe(true)
    expect(features(d.scramble, upTo(d, 2)).chunks.backPair).toBe('joined')
    expect(where(d.scramble, upTo(d, 2), 'DLB')).toBe('UBL/U')
    expect(features(d.scramble, upTo(d, 3)).chunks.backSquare).toBe('home')
    expect(features(d.scramble, upTo(d, 4)).chunks.frontPair).toBe('joined')
    expect(where(d.scramble, upTo(d, 4), 'FL')).toBe('BR/B')
    expect(where(d.scramble, upTo(d, 5), 'FL')).toBe('UF/U')
    expect(features(d.scramble, upTo(d, 5)).chunks.backSquare).toBe('home')
  })

  it('front-square-first solve does what its notes say', () => {
    const d = demos.ROUTE_FRONT_FIRST
    expect(where(d.scramble, [], 'DL')).toBe('BR/B')
    expect(features(d.scramble, upTo(d, 1)).solved.DL).toBe(true)
    expect(where(d.scramble, upTo(d, 2), 'DLF')).toBe('ULF/U')
    expect(where(d.scramble, upTo(d, 2), 'FL')).toBe('DF/F')
    expect(features(d.scramble, upTo(d, 3)).chunks.frontPair).toBe('joined')
    expect(features(d.scramble, upTo(d, 4)).chunks.frontSquare).toBe('home')
    expect(where(d.scramble, upTo(d, 4), 'BL')).toBe('UF/U')
    expect(features(d.scramble, upTo(d, 5)).chunks.backPair).toBe('joined')
    expect(where(d.scramble, upTo(d, 6), 'BL')).toBe('UB/U')
  })

  it('short solve does what its notes say', () => {
    const d = demos.ROUTE_SHORT
    expect(features(d.scramble, upTo(d, 1)).solved.DL).toBe(true)
    expect(where(d.scramble, upTo(d, 1), 'BL')).toBe('DB/D')
    expect(features(d.scramble, upTo(d, 2)).chunks.backPair).toBe('joined')
    expect(where(d.scramble, upTo(d, 2), 'DLB')).toBe('DBR/D')
    expect(features(d.scramble, upTo(d, 3)).chunks.backSquare).toBe('home')
    expect(where(d.scramble, upTo(d, 3), 'DLF')).toBe('ULF/U')
    expect(where(d.scramble, [], 'DLF')).toBe('UBL/U')
    expect(features(d.scramble, upTo(d, 4)).chunks.frontPair).toBe('joined')
  })

  it('last-pair demos start from a finished back square', () => {
    for (const d of [
      demos.PAIR_ON_TOP,
      demos.EDGE_ROUND_THE_MIDDLE,
      demos.CORNER_COMES_UP,
      demos.PAIR_ON_THE_RIGHT,
      demos.PAIR_ON_THE_BOTTOM,
      demos.SLOT_TO_PIECE,
    ]) {
      expect(features(d.scramble).chunks.backSquare, d.title).toBe('home')
    }
    expect(features(demos.PAIR_ON_TOP.scramble).chunks.frontPair).toBe('joined')
    expect(where(demos.PAIR_ON_TOP.scramble, [], 'FL')).toBe('UR/U')
    expect(features(demos.EDGE_ROUND_THE_MIDDLE.scramble).chunks.frontPair).toBe('apart')
    expect(where(demos.EDGE_ROUND_THE_MIDDLE.scramble, [], 'DLF')).toBe('ULF/U')
    expect(where(demos.EDGE_ROUND_THE_MIDDLE.scramble, [], 'FL')).toBe('DF/F')
    expect(where(demos.CORNER_COMES_UP.scramble, [], 'FL')).toBe('UR/U')
    expect(where(demos.CORNER_COMES_UP.scramble, [], 'DLF')).toBe('DRF/R')
    expect(features(demos.CORNER_COMES_UP.scramble, ["F'"]).chunks.frontPair).toBe('joined')
    expect(where(demos.PAIR_ON_THE_RIGHT.scramble, [], 'FL')).toBe('FR/F')
    expect(features(demos.PAIR_ON_THE_RIGHT.scramble).chunks.frontPair).toBe('joined')
    expect(where(demos.PAIR_ON_THE_BOTTOM.scramble, [], 'FL')).toBe('DF/D')
    expect(where(demos.PAIR_ON_THE_BOTTOM.scramble, [], 'DLF')).toBe('URB/U')
    expect(features(demos.PAIR_ON_THE_BOTTOM.scramble, ['R2']).chunks.frontPair).toBe('joined')
    const slot = features(demos.SLOT_TO_PIECE.scramble)
    expect(slot.solvedCount).toBe(4)
    expect(slot.solved.DLF).toBe(false)
    expect(features(demos.SLOT_TO_PIECE.scramble, ['D']).chunks.backBottom).toBe('joined')
    expect(features(demos.BACK_PAIR_MIRROR.scramble).chunks.frontSquare).toBe('home')
    expect(where(demos.BACK_PAIR_MIRROR.scramble, [], 'DLB')).toBe('UBL/U')
    expect(features(demos.BACK_PAIR_MIRROR.scramble, ['M']).chunks.backPair).toBe('joined')
  })

  it('framework demos are exactly three moves from solved, in the shape described', () => {
    for (const d of [demos.FRAME_SQUARE_PAIR, demos.FRAME_TWO_PAIRS, demos.FRAME_ONE_SLICE, demos.FRAME_THREE_DROPS]) {
      expect(d.steps.flatMap((s) => parseAlg(s.alg)).length, d.title).toBe(3)
    }
    const sq = features(demos.FRAME_SQUARE_PAIR.scramble)
    expect(sq.chunks.backSquare).toBe('home')
    expect(sq.chunks.frontPair).toBe('joined')
    const two = features(demos.FRAME_TWO_PAIRS.scramble)
    expect(two.solved.DL).toBe(true)
    expect(two.chunks.frontPair).toBe('joined')
    expect(two.chunks.backPair).toBe('joined')
    expect(where(demos.FRAME_TWO_PAIRS.scramble, [], 'FL')).toBe('UB/U')
    expect(where(demos.FRAME_TWO_PAIRS.scramble, [], 'BL')).toBe('DB/D')
    const one = features(demos.FRAME_ONE_SLICE.scramble)
    expect(one.solved.DL).toBe(true)
    expect(one.chunks.frontPair).toBe('apart')
    expect(one.chunks.backPair).toBe('apart')
    expect(where(demos.FRAME_ONE_SLICE.scramble, [], 'DLF')).toBe('ULF/U')
    expect(where(demos.FRAME_ONE_SLICE.scramble, [], 'DLB')).toBe('DBR/D')
    const afterSlice = features(demos.FRAME_ONE_SLICE.scramble, ["M'"])
    expect(afterSlice.chunks.frontPair).toBe('joined')
    expect(afterSlice.chunks.backPair).toBe('joined')
    const drops = features(demos.FRAME_THREE_DROPS.scramble)
    expect(drops.solved.DL).toBe(false)
    expect(drops.chunks.frontPair).toBe('joined')
    expect(drops.chunks.backPair).toBe('joined')
    expect(where(demos.FRAME_THREE_DROPS.scramble, [], 'FL')).toBe('UF/U')
    expect(where(demos.FRAME_THREE_DROPS.scramble, [], 'BL')).toBe('UB/U')
  })

  it('the turn before the square does what its notes say', () => {
    const d = demos.PREPARE_BACK_PAIR
    const at = (n: number, id: string) => where(d.scramble, upTo(d, n), id).split('/')[0]
    expect(features(d.scramble, ['D']).chunks.frontSquare).toBe('home')
    expect([at(0, 'DLB'), at(0, 'BL')]).toEqual(['DBR', 'FR'])
    expect(where(d.scramble, ['D'], 'DLB').split('/')[0]).toBe('DLB')
    expect([at(1, 'DLB'), at(1, 'BL')]).toEqual(['URB', 'DR'])
    expect(features(d.scramble, upTo(d, 2)).chunks.frontSquare).toBe('home')
    expect(at(2, 'BL')).toBe('DB')
    expect(at(3, 'DLB')).toBe('DBR')
    expect(features(d.scramble, upTo(d, 3)).chunks.backPair).toBe('joined')
    // The way the lesson compares it with.
    expect(features(d.scramble, parseAlg("D R B2 U' B")).done).toBe(true)
  })

  it('annotations exist for the full solves', () => {
    const d = demos.ROUTE_BACK_FIRST
    const notes = annotate(puzzle, parseAlg(d.scramble), d.steps.flatMap((s) => parseAlg(s.alg)))
    expect(notes[notes.length - 1].notes).toEqual(['First Block finished'])
  })
})
