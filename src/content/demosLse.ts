/** Last-six-edges examples. demosLse.test.ts checks every claim in the notes. */

import type { GalleryCase } from '../components/CaseGallery'
import type { DemoDef } from './demos'

export const LSE_SOLVE: DemoDef = {
  title: 'Worked solve: all three parts (12 moves)',
  scramble: "M' U' M U M' U2 M U M2 U2 M2 U",
  steps: [
    {
      alg: 'U',
      note: 'Orient. Four edges are the wrong way round: front, back and left on top, and the one at the bottom back. That is the arrow. U turns it so the good edge on top is in front, the end away from the bad one below.',
    },
    { alg: "M U M'", note: "The three arrow moves. Now every edge has yellow or white facing up or down." },
    {
      alg: "U'",
      note: "Left and right edges. Yellow-red is at the bottom back and yellow-orange is on top at the left. U' brings yellow-orange to the top front.",
    },
    {
      alg: "M U2 M'",
      note: "M takes yellow-orange down out of the way and brings yellow-red up at the back. U2 swings that round to the front. M' tips it over to the back again and brings yellow-orange up in front. Both now sit between their own corners.",
    },
    { alg: 'U', note: 'A quarter turn puts the two finished edges on the left and right. The top is still half a turn off; the next moves take care of that.' },
    { alg: 'M2 U2 M2', note: 'The middle slice. The two bottom edges have to swap and the top needs half a turn. The U2 between two M2s does both. Solved.' },
  ],
}

export const EOLR: DemoDef = {
  title: 'Orienting and placing at once (11 moves, 5 for both parts)',
  scramble: "U' M U2 M2 U' M U M2 U M2 U",
  steps: [
    {
      alg: "M' U' M'",
      note: "The arrow, solved with U' in the middle where the usual version has U. Both orient. But this one also drops yellow-red and yellow-orange to the bottom, one in front and one at the back.",
    },
    { alg: 'U M2', note: 'With both at the bottom, line up the corners and bring them up together. Left and right are done after five moves.' },
    { alg: "U M' U2 M2 U2 M'", note: 'The middle slice as usual.' },
  ],
}

/** Which edges are the wrong way round, and the shortest way to fix them. */
export const ORIENT_CASES: GalleryCase[] = [
  {
    look: 'Arrow pointing forward: bad at top left, front, right, and bottom front',
    alg: "M' U M'",
    note: 'The one to know. Every other case is turned into an arrow first.',
  },
  {
    look: 'Arrow pointing back: bad at top left, back, right, and bottom back',
    alg: "M U M'",
    note: 'The same shape from the other side.',
  },
  { look: 'Two on top next to each other, two below', alg: "M2 U M U M'", note: 'M2 U makes the arrow.' },
  { look: 'Two on top across from each other, two below', alg: "M U2 M' U2 M' U M'", note: "M U2 M' U2 makes the arrow." },
  { look: 'All four on top, none below', alg: "M' U2 M' U2 M' U M'", note: "M' U2 M' U2 makes the arrow." },
  { look: 'Two on top across from each other, none below', alg: "M' U M U' M' U M'" },
  { look: 'None on top, two below', alg: "M' U M' U' M U M'" },
  { look: 'One on top at the left, one below at the back', alg: "M' U' M' U2 M U M'" },
  { look: 'All six', alg: "M' U M' U M U M' U2 M' U M'", note: 'Rare: one time in 32, and the longest. Eleven moves.' },
]

export const SIDE_CASES: GalleryCase[] = [
  {
    look: 'Both at the bottom',
    alg: "U' M2", before: "U'",
    note: 'The position to aim for. Turn the top so each edge is right under the gap between its own corners, then M2.',
  },
  { look: 'Yellow-red at the top back, yellow-orange at the top front', alg: 'M2 U M2', before: "U", note: 'Down, turn, up.' },
  { look: 'Yellow-red in place on the left, yellow-orange at the bottom front', alg: 'U M U2 M', before: "U'" },
  { look: 'Yellow-red in place on the left, yellow-orange at the bottom back', alg: "U' M' U2 M'", before: "U" },
  { look: 'Yellow-red on the right, yellow-orange at the bottom back', alg: "U M U2 M'", before: "U'" },
  { look: 'Yellow-red on the right, yellow-orange at the bottom front', alg: "U' M' U2 M", before: "U" },
  { look: 'Yellow-red at the bottom front, yellow-orange on the left', alg: "U M' U2 M", before: "U'" },
  { look: 'Yellow-red at the bottom back, yellow-orange on the left', alg: "U' M U2 M'", before: "U" },
  { look: 'On the two sides, but swapped', alg: 'U M2 U2 M2', before: "U'" },
]

export const LAST_FOUR_CASES: GalleryCase[] = [
  { look: 'White on top, everything else in order', alg: 'M2', note: 'The slice is only half a turn off.' },
  { look: 'Top half a turn off, the two bottom edges swapped', alg: 'M2 U2 M2' },
  { look: 'Three edges in a cycle, yellow on top', alg: "M U2 M' U2", note: "M' U2 M U2 cycles them the other way." },
  { look: 'Three edges in a cycle, white on top', alg: "M' U2 M' U2" },
  {
    look: 'White on top, both pairs swapped front to back',
    alg: "M' U2 M2 U2 M",
    note: 'Looks like four edges wrong. The shortest way hides an M2 in the middle.',
  },
  { look: 'Yellow on top, front edges swapped and back edges swapped', alg: "M' U2 M2 U2 M'" },
  {
    look: 'All edges right, only the centres wrong',
    alg: "M2 U2 M' U2 M2 U2 M' U2",
    note: 'The four dots. The longest case, eight moves, and one time in 24.',
  },
]
