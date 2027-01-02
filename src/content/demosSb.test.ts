import { beforeAll, describe, expect, it } from 'vitest'
import { gallerySetup } from '../components/CaseGallery'
import { BLOCKS, FIRST_BLOCK, SECOND_BLOCK, locatePiece, type PieceId } from '../cube/block'
import { readFeatures } from '../cube/features'
import { parseAlg } from '../cube/moves'
import { loadPuzzle, type Puzzle } from '../cube/puzzle'
import { topCorners } from '../cube/cmll'
import { readProgress } from '../cube/whole'
import type { DemoDef } from './demos'
import { recognise } from './cmll'
import * as d from './demosSb'
import { readSeen, wayFor, LAST_PAIRS } from './lastPair'

let puzzle: Puzzle
beforeAll(async () => {
  puzzle = await loadPuzzle()
})
const sb = (scramble: string | string[], moves: string[] = []) => puzzle.blockState('sb', scramble, moves)
const features = (scramble: string | string[], moves: string[] = []) =>
  readFeatures(sb(scramble, moves), puzzle.rotations, BLOCKS.sb)
const where = (scramble: string | string[], moves: string[], id: PieceId) => {
  const loc = locatePiece(sb(scramble, moves), SECOND_BLOCK.pieces.find((p) => p.id === id)!)
  return `${loc.position}/${loc.sideFace}`
}
const upTo = (x: DemoDef, n: number) => x.steps.slice(0, n).flatMap((s) => parseAlg(s.alg))

describe('second block demos', () => {
  it('start with the first block done and finish the second', () => {
    for (const x of [d.SB_FRONT_FIRST, d.SB_BACK_FIRST, d.SB_PAIR_FIRST]) {
      const all = upTo(x, x.steps.length)
      expect(x.title).toContain(`(${all.length} moves)`)
      expect(puzzle.fbState(x.scramble)).toEqual(FIRST_BLOCK.solved)
      expect(features(x.scramble).done).toBe(false)
      expect(features(x.scramble, all).done, x.title).toBe(true)
    }
  })

  it('front square first', () => {
    const x = d.SB_FRONT_FIRST
    expect(where(x.scramble, [], 'DR')).toBe('DB/B')
    expect(where(x.scramble, ['M2'], 'DR')).toBe('UF/F')
    expect(features(x.scramble, upTo(x, 1)).solved.DR).toBe(true)
    expect(where(x.scramble, upTo(x, 1), 'FR')).toBe('UB/B')
    expect(where(x.scramble, upTo(x, 1), 'DRF')).toBe('DBR/D')
    expect(features(x.scramble, upTo(x, 2)).chunks.frontPair).toBe('joined')
    expect(where(x.scramble, upTo(x, 2), 'DR')).toBe('BR/R')
    expect(features(x.scramble, upTo(x, 3)).chunks.frontSquare).toBe('joined')
    expect(features(x.scramble, upTo(x, 4)).chunks.frontSquare).toBe('home')
    expect(where(x.scramble, upTo(x, 4), 'BR')).toBe('DB/D')
    expect(where(x.scramble, upTo(x, 4), 'DRB')).toBe('UBL/B')
    expect(features(x.scramble, upTo(x, 5)).chunks.backPair).toBe('joined')
  })

  it('back square first', () => {
    const x = d.SB_BACK_FIRST
    expect(where(x.scramble, [], 'DR')).toBe('UR/R')
    expect(where(x.scramble, upTo(x, 1), 'BR')).toBe('DF/D')
    expect(where(x.scramble, upTo(x, 2), 'DR')).toBe('BR/R')
    expect(where(x.scramble, upTo(x, 2), 'DRB')).toBe('UFR/F')
    expect(features(x.scramble, upTo(x, 3)).chunks.backPair).toBe('joined')
    expect(features(x.scramble, upTo(x, 4)).chunks.backSquare).toBe('home')
    expect(where(x.scramble, upTo(x, 5), 'DRF')).toBe('UFR/U')
    expect(where(x.scramble, upTo(x, 5), 'FR')).toBe('UB/B')
    expect(features(x.scramble, upTo(x, 6)).chunks.frontPair).toBe('joined')
  })

  it('pair first', () => {
    const x = d.SB_PAIR_FIRST
    expect(where(x.scramble, [], 'DR')).toBe('BR/R')
    expect(where(x.scramble, ['U2'], 'DRB')).toBe('UBL/B')
    expect(features(x.scramble, upTo(x, 1)).chunks.backPair).toBe('joined')
    expect(features(x.scramble, upTo(x, 2)).chunks.backSquare).toBe('home')
    expect(features(x.scramble, upTo(x, 3)).chunks.frontPair).toBe('joined')
  })

  it('first block with the next edge', () => {
    const x = d.FB_PLUS_EDGE
    const fb = (n: number) => readFeatures(puzzle.fbState(x.scramble, upTo(x, n)), puzzle.rotations)
    expect(fb(1).chunks.frontPair).toBe('joined')
    expect(fb(2).solved.BL).toBe(true)
    expect(fb(3).chunks.backSquare).toBe('home')
    expect(fb(3).done).toBe(false)
    expect(fb(4).done).toBe(true)
    expect(upTo(x, 4).length).toBe(6)
    expect(where(x.scramble, upTo(x, 4), 'DR')).toBe('FR/R')
    expect(fb(5).done).toBe(true)
    expect(features(x.scramble, upTo(x, 5)).solved.DR).toBe(true)
  })

  it('bottom edge cases are all 17 places, described correctly', () => {
    const PLACE: Record<string, string> = {
      'At the top-right': 'UR', 'At the top-front': 'UF', 'At the top-back': 'UB', 'At the top-left': 'UL',
      'At the bottom-front': 'DF', 'At the bottom-back': 'DB', 'In the front-right slot': 'FR',
      'In the back-right slot': 'BR', 'In its correct spot': 'DR',
    }
    const seen = new Set<string>()
    for (const c of d.BOTTOM_EDGE_CASES) {
      const setup = gallerySetup(c)
      const loc = where(setup, [], 'DR')
      seen.add(loc)
      const place = Object.keys(PLACE).find((k) => c.look.startsWith(k))!
      expect(loc.split('/')[0], c.look).toBe(PLACE[place])
      const face = c.look.match(/facing (\w+)/)?.[1]
      if (face) expect(loc.split('/')[1], c.look).toBe(face[0].toUpperCase())
      expect(features(setup, parseAlg(c.alg)).solved.DR).toBe(true)
    }
    expect(seen.size).toBe(17)
  })

  it('pair cases start with the square home and are described correctly', () => {
    const at = (list: typeof d.STUCK_CASES, i: number, id: PieceId) => where(gallerySetup(list[i]), [], id)
    for (const c of [...d.FRONT_PAIR_CASES, d.STUCK_CASES[0], d.STUCK_CASES[1]])
      expect(features(gallerySetup(c)).chunks.backSquare, c.look).toBe('home')
    for (const c of [...d.BACK_PAIR_CASES, d.STUCK_CASES[2]])
      expect(features(gallerySetup(c)).chunks.frontSquare, c.look).toBe('home')
    for (const c of [...d.FRONT_PAIR_CASES, ...d.BACK_PAIR_CASES, ...d.STUCK_CASES])
      expect(features(gallerySetup(c), parseAlg(c.alg)).done, c.look).toBe(true)
    const pairs = (list: typeof d.STUCK_CASES, e: PieceId, c: PieceId) => list.map((_, i) => `${at(list, i, e)} ${at(list, i, c)}`)
    expect(pairs(d.FRONT_PAIR_CASES, 'FR', 'DRF')).toEqual([
      'UF/F ULF/F', 'UL/L UBL/L', 'UF/U UFR/U', 'UB/B UFR/U', 'DF/D ULF/F', 'DB/D UFR/U',
    ])
    expect(pairs(d.BACK_PAIR_CASES, 'BR', 'DRB')).toEqual([
      'UB/B UBL/B', 'UL/L ULF/L', 'UB/U URB/U', 'UF/F URB/U', 'DB/D UBL/B',
    ])
    expect(at(d.STUCK_CASES, 0, 'FR')).toBe('FR/F')
    expect(at(d.STUCK_CASES, 1, 'FR')).toBe('DF/F')
    expect(at(d.STUCK_CASES, 1, 'DRF')).toBe('DRF/F')
    expect(at(d.STUCK_CASES, 2, 'BR')).toBe('BR/B')
    expect(features(gallerySetup(d.STUCK_CASES[0]), ['R', "U'", "R'"]).chunks.frontPair).toBe('joined')
    expect(features(gallerySetup(d.STUCK_CASES[1]), ['r', 'U', "R'"]).chunks.frontPair).toBe('joined')
  })
})

describe('the two-corner example', () => {
  it('is a top and bottom case that ends with solved corners, and the normal way would leave H', () => {
    const { scramble, steps } = d.TWO_CORNERS
    const [way, corners] = steps.map((s) => parseAlg(s.alg))
    const seen = readSeen(puzzle.cube(scramble), 'front')
    expect(seen).toEqual(['U', 'D'])
    expect(LAST_PAIRS.front.ways[wayFor('front', seen)].alg).toBe(steps[0].alg)
    const groupAfter = (moves: string[]) => recognise(puzzle, topCorners(puzzle.cube(scramble, moves))!)?.group
    expect(groupAfter(way)).toBe('pi')
    expect(groupAfter(parseAlg(LAST_PAIRS.front.ways[0].alg))).toBe('h')
    expect(readProgress(puzzle.cube(scramble, [...way, ...corners]), puzzle.frames)).toMatchObject({ fb: true, sb: true, corners: true })
  })
})
