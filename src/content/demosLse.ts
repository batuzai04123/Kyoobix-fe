/** Last-six-edges examples. demosLse.test.ts checks every claim in the notes. */

import type { GalleryCase } from '../components/CaseGallery'
import { ALL_SIX, ARROWS, TO_ARROW } from './badEdges'
import type { DemoDef } from './demos'

export const LSE_SOLVE: DemoDef = {
  title: 'Example: all three parts (12 moves)',
  scramble: "M' U' M U M' U2 M U M2 U2 M2 U",
  steps: [
    {
      alg: 'U',
      note: 'Part 1: fix the bad edges. Four edges are bad: three on top (front, back and left) and one at the bottom-back. This is an arrow. U turns the top until the arrow points to the bad edge at the back.',
    },
    { alg: "M U M'", note: 'These three moves solve the arrow. Now every edge has yellow or white facing up or down.' },
    {
      alg: "U'",
      note: "Part 2: the left and right edges. Yellow-red is at the bottom-back, and yellow-orange is on top at the left. U' moves yellow-orange to the top-front.",
    },
    {
      alg: "M U2 M'",
      note: "M moves yellow-orange down and brings yellow-red up at the back. U2 moves yellow-red to the front. M' moves it to the back again and brings yellow-orange up at the front. Now both edges are between their own corners.",
    },
    { alg: 'U', note: 'This turn brings the two edges to the left and right. The top layer still needs a half turn, but the next moves will fix that.' },
    { alg: 'M2 U2 M2', note: 'Part 3: the middle slice. The two bottom edges must swap, and the top needs a half turn. These three moves do both. The cube is solved.' },
  ],
}

export const EOLR: DemoDef = {
  title: 'Fix the bad edges and get left and right ready (11 moves, 5 for both parts)',
  scramble: "U' M U2 M2 U' M U M2 U M2 U",
  steps: [
    {
      alg: "M' U' M'",
      note: "Solve the arrow with U' in the middle, not U. Both make all edges good. But this one also brings yellow-red and yellow-orange to the bottom, one at the front and one at the back.",
    },
    { alg: 'U M2', note: 'Both edges are on the bottom now. Turn the top to the correct position and bring both up together. The left and right edges are done after five moves.' },
    { alg: "U M' U2 M2 U2 M'", note: 'Now solve the middle slice as usual.' },
  ],
}

/** Which edges are the wrong way round, and the shortest way to fix them. The same patterns as in the map of the lesson. */
export const ORIENT_CASES: GalleryCase[] = [
  { ...ARROWS[0], note: 'Learn this one first. You turn every other case into an arrow.' },
  { ...ARROWS[1], note: 'This is the same shape, but it points to the other side.' },
  ...TO_ARROW.flatMap(({ setup, cases }) => cases.map((c) => ({ ...c, note: `${setup} makes the arrow. Then turn the top until it points to the bad edge on the bottom.` }))),
  { ...ALL_SIX, note: 'This is the longest case, with 11 moves. You see it only once in 32 solves.' },
]

/** A few of them, to practise seeing which edges are bad. */
export const BAD_EXAMPLES: GalleryCase[] = [...ARROWS, TO_ARROW[2].cases[0], TO_ARROW[3].cases[1], TO_ARROW[1].cases[2]]

export const SIDE_CASES: GalleryCase[] = [
  {
    look: 'Both edges are on the bottom',
    alg: "U' M2", before: "U'",
    note: 'Try to reach this position. Turn the top until each edge is under the space between its own corners. Then do M2.',
  },
  { look: 'Yellow-red is at the top-back, yellow-orange is at the top-front', alg: 'M2 U M2', before: "U", note: 'Move both down, turn the top, and move both up.' },
  { look: 'Yellow-red is in place on the left, yellow-orange is at the bottom-front', alg: 'U M U2 M', before: "U'" },
  { look: 'Yellow-red is in place on the left, yellow-orange is at the bottom-back', alg: "U' M' U2 M'", before: "U" },
  { look: 'Yellow-red is on the right, yellow-orange is at the bottom-back', alg: "U M U2 M'", before: "U'" },
  { look: 'Yellow-red is on the right, yellow-orange is at the bottom-front', alg: "U' M' U2 M", before: "U" },
  { look: 'Yellow-red is at the bottom-front, yellow-orange is on the left', alg: "U M' U2 M", before: "U'" },
  { look: 'Yellow-red is at the bottom-back, yellow-orange is on the left', alg: "U' M U2 M'", before: "U" },
  { look: 'Both are on the left and right, but they are swapped', alg: 'U M2 U2 M2', before: "U'" },
]

export const LAST_FOUR_CASES: GalleryCase[] = [
  { look: 'White is on top, and everything else is correct', alg: 'M2', note: 'The middle slice only needs a half turn.' },
  { look: 'The top needs a half turn, and the two bottom edges are swapped', alg: 'M2 U2 M2' },
  { look: 'Three edges are wrong, yellow is on top', alg: "M U2 M' U2", note: "M' U2 M U2 moves them in the other direction." },
  { look: 'Three edges are wrong, white is on top', alg: "M' U2 M' U2" },
  {
    look: 'White is on top, and the front and back edges are swapped',
    alg: "M' U2 M2 U2 M",
    note: 'It looks like four edges are wrong. The shortest solution has an M2 in the middle.',
  },
  { look: 'Yellow is on top, the two front edges are swapped, and the two back edges are swapped', alg: "M' U2 M2 U2 M'" },
  {
    look: 'All edges are correct, but the centres are wrong',
    alg: "M2 U2 M' U2 M2 U2 M' U2",
    note: 'This is the longest case, with eight moves. You see it once in 24 solves.',
  },
]
