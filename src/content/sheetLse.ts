/**
 * The last six edges on paper. A reader has no 3D cube there, so these lists
 * leave out no position, and each one is drawn. sheetLse.test.ts checks that.
 */

import { lseFromCube, type LseState } from '../cube/lse'
import { invertAlg, parseAlg } from '../cube/moves'
import type { Puzzle } from '../cube/puzzle'

/** Every pattern of bad edges, apart from turns of the top. All end with the arrow. */
export const SHEET_ORIENT = [
  "M' U M'",
  "M U M'",
  "M2 U M U M'",
  "M U2 M' U2 M' U M'",
  "M' U2 M' U2 M' U M'",
  "M' U M U' M' U M'",
  "M' U M U2 M' U M'",
  "M' U M' U' M U M'",
  "M' U' M' U2 M U M'",
  "M U M U M' U M'",
  "M' U M' U M U M' U2 M' U M'",
]

/** The left and right edges. When only one of them is at the top-front or top-back and the other is on a side, M2 leads to one of these. */
export const SHEET_SIDES = [
  "U' M2",
  'U M2',
  'M2 U M2',
  "M2 U' M2",
  'U M U2 M',
  "U' M' U2 M'",
  "U M U2 M'",
  "U' M' U2 M",
  "U M' U2 M",
  "U' M U2 M'",
  "U M' U2 M'",
  "U' M U2 M",
  'U M2 U2 M2',
  "M' U2 M U M2",
  "M' U2 M' U M2",
  "M' U2 M' U' M2",
  "M' U2 M U' M2",
  "U2 M' U2 M U' M2",
  "U2 M' U2 M' U' M2",
  "U2 M' U2 M U M2",
  "U2 M' U2 M' U M2",
]

/** The middle slice with yellow on top. With white on top, M2 leads to one of these or solves the cube. */
export const SHEET_SLICE = [
  "M U2 M' U2",
  "M' U2 M U2",
  "U2 M U2 M'",
  "U2 M' U2 M",
  "M2 U2 M' U2 M'",
  'M2 U2 M U2 M',
  "M' U2 M' U2 M2",
  'M U2 M U2 M2',
  'M2 U2 M2 U2',
  "M' U2 M2 U2 M'",
  "U2 M' U2 M2 U2 M' U2",
]

/** The position an algorithm is for, with the top turned so that its corners are in place. */
export function sheetState(puzzle: Puzzle, alg: string): LseState {
  const back = invertAlg(parseAlg(alg))
  for (const first of ['', 'U', 'U2', "U'"]) {
    const s = lseFromCube(puzzle.cube([...parseAlg(first), ...back]))
    if (s?.turn === 0) return s
  }
  throw new Error(`"${alg}" does not belong to the last six edges`)
}
