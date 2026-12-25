/** Everything the lessons and trainer say about the corner cases. */

import {
  AUF,
  cmllSignature,
  cornerStickers,
  lineUp,
  topCorners,
  type TopCorners,
} from '../cube/cmll'
import type { Face, StickerColor } from '../cube/block'
import { invertAlg, parseAlg } from '../cube/moves'
import type { Puzzle } from '../cube/puzzle'
import { tidy } from '../cube/readAlg'
import { CMLL_CASES, type CmllCase, type CmllGroupId } from './cmllCases'

export { CMLL_CASES, type CmllCase, type CmllGroupId }

export interface CmllGroup {
  id: CmllGroupId
  name: string
  /** How many of the four corners show yellow on top, and where the rest point. */
  look: string
  /** How to learn the group. */
  advice: string
  /** Chance of meeting it, out of 27 equally likely twists. */
  outOf27: number
}

export const CMLL_GROUPS: CmllGroup[] = [
  {
    id: 's',
    name: 'Sune',
    look: 'One corner has yellow on top. Hold it at the front-right: the other front corner shows yellow on the left, and no yellow is visible in front.',
    advice:
      'Start here. The plain Sune is seven moves and probably the first corner sequence you ever learned; the others share its shape.',
    outOf27: 4,
  },
  {
    id: 'as',
    name: 'Anti-Sune',
    look: 'One corner has yellow on top, but the rest turn the other way. Hold it at the front-left: the front-right corner shows yellow on the right, and no yellow is visible in front.',
    advice: 'Each case is a Sune case undone or mirrored. Learn it next to its Sune partner and you learn two for the price of one.',
    outOf27: 4,
  },
  {
    id: 'l',
    name: 'L',
    look: 'Two corners have yellow on top and they are diagonal from each other. Hold them at the front-right and back-left.',
    advice: 'Best and Good are eight moves each: learn them first. The commutator cases use D turns and need no regrip.',
    outOf27: 4,
  },
  {
    id: 'u',
    name: 'U',
    look: 'Two neighbouring corners have yellow on top. The other two show yellow on the same side, like headlights. Hold the headlights at the back.',
    advice: "Upper row is six moves, F R U R' U' F', the shortest sequence in the whole set.",
    outOf27: 4,
  },
  {
    id: 't',
    name: 'T',
    look: 'Two neighbouring corners have yellow on top. The other two show yellow on opposite sides, facing away from each other. Hold the two yellow tops in front.',
    advice: 'Left bar and Right bar are the standard eight-move T sequences, mirrored. The rest are worth learning later.',
    outOf27: 4,
  },
  {
    id: 'pi',
    name: 'Pi',
    look: 'No yellow on top. Two corners show yellow side by side on one face; the other two point away from each other. Hold the side-by-side pair on the left.',
    advice: "Right bar, F (R U R' U') twice F', is one you can work out rather than memorise. Build out from there.",
    outOf27: 4,
  },
  {
    id: 'h',
    name: 'H',
    look: 'No yellow on top. Yellow shows as two pairs on opposite faces. Hold them front and back.',
    advice: 'Only four cases and they come up half as often as the other groups. Leave them until the bigger groups are solid.',
    outOf27: 2,
  },
  {
    id: 'o',
    name: 'O',
    look: 'Every corner already has yellow on top. They only need to change places, or are already done.',
    advice: 'These are the two "place the corners" sequences from the two-look method, so you will know them already.',
    outOf27: 1,
  },
]

/** One sticker: which corner place, which face of it. */
export type StickerAt = [place: 'ULF' | 'UFR' | 'URB' | 'UBL', face: Face]

/**
 * How to tell the cases of a group apart, holding the cube as described
 * above: look at the first sticker, then compare it with the other two.
 * All of them are on the top, front or right, so nothing has to be turned.
 */
export const RECOGNITION: Record<CmllGroupId, StickerAt[]> = {
  s: [['ULF', 'F'], ['UFR', 'R'], ['URB', 'U']],
  as: [['ULF', 'F'], ['UBL', 'U'], ['URB', 'U']],
  l: [['ULF', 'F'], ['UFR', 'R'], ['URB', 'R']],
  u: [['ULF', 'F'], ['UFR', 'F'], ['URB', 'U']],
  t: [['ULF', 'F'], ['UFR', 'F'], ['UBL', 'U']],
  pi: [['ULF', 'F'], ['URB', 'R'], ['UFR', 'U']],
  h: [['UFR', 'R'], ['URB', 'R'], ['UBL', 'U']],
  o: [['ULF', 'F'], ['UFR', 'F']],
}

export type Relation = 'same' | 'opposite' | 'neighbour'
const OPPOSITE: Partial<Record<StickerColor, StickerColor>> = { green: 'blue', blue: 'green', red: 'orange', orange: 'red' }

export function relation(a: StickerColor, b: StickerColor): Relation {
  return a === b ? 'same' : OPPOSITE[a] === b ? 'opposite' : 'neighbour'
}

const PLACE_WORDS = { ULF: 'front-left', UFR: 'front-right', URB: 'back-right', UBL: 'back-left' }
const FACE_WORDS: Partial<Record<Face, string>> = { U: 'top', F: 'front', R: 'right', L: 'left', B: 'back' }
export const stickerWords = ([place, face]: StickerAt) => `the ${FACE_WORDS[face]} of the ${PLACE_WORDS[place]} corner`

/** The answers to the group's comparisons, for corners held at the drawn angle. */
export function readRelations(group: CmllGroupId, corners: TopCorners): Relation[] {
  const stickers = cornerStickers(corners)
  const [first, ...rest] = RECOGNITION[group].map(([p, f]) => stickers[p][f] as StickerColor)
  return rest.map((c) => relation(first, c))
}

export const GROUP_BY_ID = Object.fromEntries(CMLL_GROUPS.map((g) => [g.id, g])) as Record<CmllGroupId, CmllGroup>
export const CASE_BY_ID = Object.fromEntries(CMLL_CASES.map((c) => [c.id, c])) as Record<string, CmllCase>

export const caseTitle = (c: CmllCase) => `${GROUP_BY_ID[c.group].name}, ${c.name.toLowerCase()}`

/** Two-look method: seven sequences that turn every corner yellow-side up. */
export const TWIST_ALGS: { group: CmllGroupId; alg: string; hold: string; note: string }[] = [
  { group: 's', alg: "R U R' U R U2 R'", hold: 'Yellow top at the front-left. The front-right corner shows yellow in front.', note: 'Right hand only: up, U, down, U, up, U2, down.' },
  { group: 'as', alg: "R U2 R' U' R U' R'", hold: 'Yellow top at the back-right. The front-left corner shows yellow in front.', note: 'Sune run backwards.' },
  { group: 'l', alg: "F R' F' r U R U' r'", hold: 'Yellow tops at the front-right and back-left. The front-left corner shows yellow in front.', note: 'The T sequence run backwards.' },
  { group: 'u', alg: "R2 D R' U2 R D' R' U2 R'", hold: 'Headlights in front: both front corners show yellow in front.', note: 'Pull the D turns with the left ring finger; the right hand never lets go.' },
  { group: 't', alg: "r U R' U' r' F R F'", hold: 'Yellow tops on the right. The left corners show yellow in front and at the back.', note: "The eight-move T with a wide first turn, which keeps the hand still." },
  { group: 'pi', alg: "R U2 R2 U' R2 U' R2 U2 R", hold: 'Two yellows side by side on the left. The right corners show yellow in front and at the back.', note: 'Nothing but R and U, all in one rhythm.' },
  { group: 'h', alg: "R U R' U R U' R' U R U2 R'", hold: 'Two yellows on the left, two on the right.', note: "Sune with R U' R' U added in the middle." },
]

/** ...and two that move the corners to their places. */
export const PLACE_ALGS: { id: 'adjacent' | 'diagonal'; name: string; alg: string; look: string }[] = [
  {
    id: 'adjacent',
    name: 'Neighbours swap',
    alg: "R U R' F' R U R' U' R' F R2 U' R'",
    look: 'One side shows two stickers of the same colour. Hold that side on the left.',
  },
  {
    id: 'diagonal',
    name: 'Diagonals swap',
    alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'",
    look: 'No side shows a matching pair. Any angle will do.',
  },
]

/** The moves that put a case on a cube with both blocks finished. */
export function caseSetup(alg: string): string[] {
  return invertAlg(parseAlg(alg))
}

export function caseCorners(puzzle: Puzzle, alg: string): TopCorners {
  return topCorners(puzzle.cube(caseSetup(alg))) as TopCorners
}

let index: Map<string, CmllCase> | null = null

/** Which of the 42 cases this is; null when the corners are already solved. */
export function recognise(puzzle: Puzzle, corners: TopCorners): CmllCase | null {
  if (!index) {
    index = new Map(CMLL_CASES.map((c) => [cmllSignature(caseCorners(puzzle, c.algs[0]), puzzle.codeMove('U')), c]))
  }
  return index.get(cmllSignature(corners, puzzle.codeMove('U'))) ?? null
}

/** The algorithm with whatever U turn this position needs first, merged into it. */
export function algFor(puzzle: Puzzle, corners: TopCorners, alg: string): string[] | null {
  const core = parseAlg(alg)
  while (core[0]?.startsWith('U')) core.shift()
  const turn = lineUp(corners, puzzle.codeMove('U'), puzzle.codeMove(core.join(' ')))
  return turn === null ? null : [...(turn ? [turn] : []), ...core]
}

/** Moves in the algorithm itself, not counting a U turn that lines it up. */
export function algLength(alg: string): number {
  const core = parseAlg(alg)
  while (core[0]?.startsWith('U')) core.shift()
  return core.length
}

/** A case shown from a random angle with a random final turn. */
export function randomView(c: CmllCase, random: () => number = Math.random): string[] {
  const pick = () => AUF[Math.floor(random() * 4)]
  return tidy([pick(), ...caseSetup(c.algs[0]), pick()].filter(Boolean))
}
