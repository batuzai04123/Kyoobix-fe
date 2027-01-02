/**
 * The two-corner rule. The last pair of the Second Block can go in in three
 * ways. Two corners tell which way to use, and then the top corners are always
 * an O, L or Pi case.
 *
 * In those three groups, the twists of two opposite corners cancel. Each way
 * changes the twists by a different amount, and the two corners show how much
 * is needed. The idea to use the last pair for this comes from James Straughan:
 * https://sites.google.com/site/athefre/roux/cmll-prediction
 */

import { CORNER_POSITIONS, type Face } from '../cube/block'
import { parseAlg } from '../cube/moves'
import { tidy } from '../cube/readAlg'
import type { CubeState } from '../cube/whole'
import { CMLL_CASES, GROUP_BY_ID, randomView, type CmllCase, type CmllGroupId } from './cmll'

export type PairId = 'front' | 'back'
/** Where yellow is on the first corner, and on the second. */
export type Seen = readonly [Face, Face]

export interface LastPair {
  name: string
  /** Takes the pair out of a finished block. It stays joined, ready for the first way. */
  open: string
  /** The places of the two corners. */
  look: readonly [string, string]
  /** The same in words. */
  lookAt: string
  /** What to think when yellow cannot be seen. */
  hidden: string
  /** How the pair looks when it is joined the other way around. The rule does not fit then. */
  other: string
  /** Turns that one over. After them, the pair is ready for the rule. */
  over: string
  /** The normal way first. */
  ways: readonly { alg: string; seen: readonly Seen[] }[]
}

export const LAST_PAIRS: Record<PairId, LastPair> = {
  front: {
    name: 'Front pair',
    open: "R U R'",
    look: ['UFR', 'DRF'],
    lookAt: 'the top corner at the front-right, and the corner below it',
    hidden: 'If you do not see yellow on the lower corner, it is on the bottom.',
    other: 'Does your pair point to the right, with orange on top?',
    over: "r U2 R'",
    ways: [
      { alg: "R U' R'", seen: [['U', 'F'], ['F', 'R'], ['R', 'D']] },
      { alg: "U R U2 R'", seen: [['U', 'R'], ['F', 'D'], ['R', 'F']] },
      { alg: "F' r' F' r F", seen: [['U', 'D'], ['F', 'F'], ['R', 'R']] },
    ],
  },
  back: {
    name: 'Back pair',
    open: "R' U' R",
    look: ['ULF', 'UFR'],
    lookAt: 'the two top corners at the front: first the left one, then the right one',
    hidden: 'If you do not see yellow on the left corner, it is on the left side.',
    other: 'Is your pair at the back right, with orange on top?',
    over: "r' U2 R",
    ways: [
      { alg: "R' U R", seen: [['U', 'U'], ['F', 'F'], ['L', 'R']] },
      { alg: "U' R' U2 R", seen: [['U', 'R'], ['F', 'U'], ['L', 'F']] },
      { alg: "R' F' U F R", seen: [['U', 'F'], ['F', 'R'], ['L', 'U']] },
    ],
  },
}

export const PAIR_IDS = Object.keys(LAST_PAIRS) as PairId[]
/** The corner groups that the rule can leave. */
export const RULE_GROUPS: readonly CmllGroupId[] = ['o', 'l', 'pi']

/** One name for what the two corners show, such as "UF". */
export const seenKey = (seen: Seen) => seen.join('')

export const FACE_NAME: Record<Face, string> = { U: 'top', D: 'bottom', F: 'front', B: 'back', L: 'left', R: 'right' }
export const seenWords = ([a, b]: Seen) => `${FACE_NAME[a]}, ${FACE_NAME[b]}`

/** Where yellow is on the two corners of the rule. */
export function readSeen(cube: CubeState, pair: PairId): Seen {
  const [a, b] = LAST_PAIRS[pair].look.map((place) => {
    const at = CORNER_POSITIONS.findIndex((p) => p === place)
    const twist = (cube.corners.find((code) => Math.floor(code / 3) === at) as number) % 3
    return place[(3 - twist) % 3] as Face
  })
  return [a, b]
}

/** The number of the way that the rule gives. */
export const wayFor = (pair: PairId, seen: Seen) =>
  LAST_PAIRS[pair].ways.findIndex((w) => w.seen.some((s) => seenKey(s) === seenKey(seen)))

/** How often each case comes in a real solve. */
const chance = (c: CmllCase) => GROUP_BY_ID[c.group].outOf27 / CMLL_CASES.filter((x) => x.group === c.group).length

/** A cube with only this pair and the top still to do. The corners are as mixed as in a real solve. */
export function lastPairScramble(pair: PairId, random: () => number = Math.random): string[] {
  let left = random() * CMLL_CASES.reduce((sum, c) => sum + chance(c), 0)
  const kase = CMLL_CASES.find((c) => (left -= chance(c)) < 0) ?? CMLL_CASES[0]
  return tidy([...randomView(kase, random), ...parseAlg(LAST_PAIRS[pair].open)])
}
