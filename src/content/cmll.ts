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
    look: 'One corner has yellow on top. Hold it at the front-right. Then the front-left corner shows yellow on the left, and you see no yellow on the front.',
    advice:
      'Start with this group. The normal Sune has seven moves, and you may already know it. The other cases use similar moves.',
    outOf27: 4,
  },
  {
    id: 'as',
    name: 'Anti-Sune',
    look: 'One corner has yellow on top, but the other three are twisted the opposite way from Sune. Hold it at the front-left. Then the front-right corner shows yellow on the right, and you see no yellow on the front.',
    advice: 'Each case is a Sune case done backwards or mirrored. So learn each one together with its matching Sune case.',
    outOf27: 4,
  },
  {
    id: 'l',
    name: 'L',
    look: 'Two corners have yellow on top, and they are diagonal to each other. Hold them at the front-right and back-left.',
    advice: 'Learn Best and Good first, because they have only eight moves. The two commutator cases use D turns, and you do not need to change how you hold the cube.',
    outOf27: 4,
  },
  {
    id: 'u',
    name: 'U',
    look: 'Two corners next to each other have yellow on top. The other two show yellow on the same side. These two are called headlights. Hold them at the back.',
    advice: "Learn Upper row first. It has only six moves, F R U R' U' F', and it is the shortest algorithm of all.",
    outOf27: 4,
  },
  {
    id: 't',
    name: 'T',
    look: 'Two corners next to each other have yellow on top. The other two show yellow on opposite sides. Hold the two corners with yellow on top at the front.',
    advice: 'Learn Left bar and Right bar first. They have eight moves and are mirrors of each other. Learn the others later.',
    outOf27: 4,
  },
  {
    id: 'pi',
    name: 'Pi',
    look: 'No corner has yellow on top. Two corners show yellow next to each other on one side. The other two show yellow on opposite sides. Hold the two that are next to each other on the left.',
    advice: "Learn Right bar first, because it is easy to remember: F, then R U R' U' two times, then F'.",
    outOf27: 4,
  },
  {
    id: 'h',
    name: 'H',
    look: 'No corner has yellow on top. You see two yellow stickers next to each other on one side, and two more on the opposite side. Hold them at the front and the back.',
    advice: 'This group has only four cases, and you see them half as often as the other groups. Learn them last.',
    outOf27: 2,
  },
  {
    id: 'o',
    name: 'O',
    look: 'All four corners have yellow on top. They only need to change places, or they are already solved.',
    advice: 'You already know these two if you learned the two-look method. They are the algorithms that put the corners in place.',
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

/** Two stickers with a line between them. */
export type Link = [StickerAt, StickerAt]

/**
 * Where a case's name comes from. Most names describe the stickers that have
 * the same colour: a bar, a slash, an X. Read them on the top, or on the front
 * where the top is yellow. The names of the O cases say which corners must
 * change places. The names of the L cases do not come from a pattern.
 */
export function nameLinks(group: CmllGroupId, corners: TopCorners): Link[] {
  if (group === 'l') return []
  const stickers = cornerStickers(corners)
  if (group === 'o') {
    const sides: [Face, 'ULF' | 'UFR' | 'URB' | 'UBL', 'ULF' | 'UFR' | 'URB' | 'UBL'][] = [
      ['L', 'UBL', 'ULF'], ['F', 'ULF', 'UFR'], ['R', 'UFR', 'URB'], ['B', 'URB', 'UBL'],
    ]
    const right = sides.findIndex(([face, a, b]) => stickers[a][face] === stickers[b][face])
    // Two corners that are already right next to each other: the two on the other side must swap.
    const [, a, b] = right < 0 ? (['U', 'UBL', 'UFR'] as const) : sides[(right + 2) % 4]
    return [[[a, 'U'], [b, 'U']]]
  }
  const front: Face = group === 'pi' || group === 'h' ? 'U' : 'F'
  const spots: StickerAt[] = [['UBL', 'U'], ['URB', 'U'], ['ULF', front], ['UFR', front]]
  return spots.flatMap((a, i) => spots.slice(i + 1).filter((b) => stickers[a[0]][a[1]] === stickers[b[0]][b[1]]).map((b): Link => [a, b]))
}

/** The same in words, for one case. Null when the name has no picture. */
export function nameReason(c: CmllCase, links: readonly Link[]): string | null {
  if (!links.length) return null
  if (c.group === 'o') return 'The arrow shows the two corners that must change places.'
  const lines = links.length === 1 ? 'The line joins two stickers' : 'Each line joins two stickers'
  return `${lines} of the same colour. That is why this case is called "${c.name}".`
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

export const caseTitle = (c: CmllCase) => `${GROUP_BY_ID[c.group].name}, ${c.name === 'X' ? 'X' : c.name.toLowerCase()}`

/** Two-look method: seven sequences that turn every corner yellow-side up. */
export const TWIST_ALGS: { group: CmllGroupId; alg: string; hold: string; note: string }[] = [
  { group: 's', alg: "R U R' U R U2 R'", hold: 'Hold the corner with yellow on top at the front-left. The front-right corner shows yellow on the front.', note: 'You only need to turn the right layer and the top layer.' },
  { group: 'as', alg: "R U2 R' U' R U' R'", hold: 'Hold the corner with yellow on top at the back-right. The front-left corner shows yellow on the front.', note: 'This is the Sune algorithm done backwards.' },
  { group: 'l', alg: "F R' F' r U R U' r'", hold: 'Hold the corners with yellow on top at the front-right and back-left. The front-left corner shows yellow on the front.', note: 'This is the T algorithm done backwards.' },
  { group: 'u', alg: "R2 D R' U2 R D' R' U2 R'", hold: 'Both front corners show yellow on the front.', note: 'Turn D with your left ring finger, so your right hand can stay in place.' },
  { group: 't', alg: "r U R' U' r' F R F'", hold: 'Hold the corners with yellow on top on the right. The left corners show yellow on the front and on the back.', note: "The first turn is r, not R. This way you do not need to change how you hold the cube." },
  { group: 'pi', alg: "R U2 R2 U' R2 U' R2 U2 R", hold: 'Hold the two yellow stickers that are next to each other on the left. The right corners show yellow on the front and on the back.', note: 'This one uses only R and U turns.' },
  { group: 'h', alg: "R U R' U R U' R' U R U2 R'", hold: 'Hold the cube so that you have two yellow stickers on the left side and two on the right side.', note: "This is Sune with R U' R' U added in the middle." },
]

/** ...and two that move the corners to their places. */
export const PLACE_ALGS: { id: 'adjacent' | 'diagonal'; name: string; alg: string; look: string }[] = [
  {
    id: 'adjacent',
    name: 'Swap two corners next to each other',
    alg: "R U R' F' R U R' U' R' F R2 U' R'",
    look: 'One side has two corner stickers of the same colour. Hold that side on the left.',
  },
  {
    id: 'diagonal',
    name: 'Swap two diagonal corners',
    alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'",
    look: 'No side has two corner stickers of the same colour. You can hold any side in front.',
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
