/** Second Block examples. secondBlockDemos.test.ts checks every claim in the notes. */

import type { GalleryCase } from '../components/CaseGallery'
import type { DemoDef } from './demos'

export const SB_FRONT_FIRST: DemoDef = {
  title: 'Example 1: front square first (11 moves)',
  scramble: "R2 U' r' U2 M' r U' R U' M",
  steps: [
    {
      alg: "M2 U' R2",
      note: "Bottom edge. The white-orange edge is at the bottom-back, with orange facing back. M2 moves it up to the top-front. U' moves it to the right side. R2 turns it down into place.",
    },
    {
      alg: "R'",
      note: "Front pair. The green-orange edge is on top at the back. Its corner is at the bottom-back-right. R' moves the corner up next to the edge, and now they are a pair. The bottom edge also moves to the back-right slot. That is fine, because you will bring it back.",
    },
    {
      alg: "U' R2 U2",
      note: "U' moves the pair out of the right layer. R2 moves the bottom edge to the front-right slot. U2 puts the pair on top of it. Now you have a square.",
    },
    { alg: "R'", note: "R' turns the square down into place. The front square is finished." },
    {
      alg: "r'",
      note: "Back pair. The blue-orange edge is at the bottom-back. Its corner is above it, at the back-left. r' moves the edge up next to the corner. The same turn opens the back-right slot.",
    },
    { alg: 'U R', note: 'U moves the pair above the open slot, and R closes it. The Second Block is finished.' },
  ],
}

export const SB_BACK_FIRST: DemoDef = {
  title: 'Example 2: back square first (11 moves)',
  scramble: "r2 U' r U' R' U2 M U' r' U2 M'",
  steps: [
    { alg: 'R2', note: 'Bottom edge. It is at the top-right, with orange facing right. R2 turns it down into place.' },
    {
      alg: "U2 R' U'",
      note: "Back pair. The blue-orange edge is at the bottom-front, and M' can bring it to the top-front. So the corner must be there first. U2 moves the corner to the left, so that R does not move it. R' moves the bottom edge to the back-right slot. U' moves the corner to the front.",
    },
    { alg: "M'", note: "M' moves the edge up next to the corner. Now they are a pair on the front face." },
    { alg: "U' R", note: "U' puts the pair on top of the bottom edge. R turns all three pieces into place. The back square is finished." },
    {
      alg: "U'",
      note: "Front pair. U' moves the corner to the front-right, with orange facing up. It also moves the green-orange edge to the back.",
    },
    { alg: 'R', note: 'R moves the corner up next to the edge, and it opens the front-right slot.' },
    { alg: "U R'", note: "U moves the pair above the slot, and R' closes it. The Second Block is finished." },
  ],
}

export const SB_PAIR_FIRST: DemoDef = {
  title: 'Example 3: pair first (8 moves)',
  scramble: "R U r' U' R' U' M U2",
  steps: [
    {
      alg: "U2 M'",
      note: "The bottom edge is in the back-right slot, with orange facing right. It needs only one R, so leave it there. The blue-orange edge and its corner are both on top, so join them first. U2 moves the corner to the back-left. M' moves the edge to the back, next to the corner.",
    },
    { alg: 'U R', note: 'U puts the pair on top of the bottom edge. One R puts all three pieces in place. You have a square after four moves.' },
    {
      alg: 'U r',
      note: 'U moves the last corner to the front-left. r moves the green-orange edge up next to it, and it opens the front slot.',
    },
    { alg: "U' R'", note: "U' moves the pair above the slot, and R' closes it. The Second Block is finished." },
  ],
}

export const FB_PLUS_EDGE: DemoDef = {
  title: 'The First Block and the bottom-right edge together (7 moves)',
  scramble: "U L2 B' U2 L B' L F2 L D2 F' R2 U2 B' U2 B D2 R2 U2 L2 F'",
  steps: [
    { alg: 'U B2 U', note: 'This makes the front pair. White-red-green and green-red are joined.' },
    { alg: "L'", note: 'The blue-red edge goes into place.' },
    { alg: 'D', note: 'D moves the bottom row next to it. The back square is finished.' },
    { alg: 'F2', note: 'F2 puts the front pair in. The First Block is finished in six moves. That is the fewest possible for this scramble.' },
    {
      alg: "R'",
      note: "Now look at the right side. The white-orange edge is already in the front-right slot, with orange facing right. R' puts it in place. If you see this during inspection, you can do it without stopping.",
    },
  ],
}

/** The white-orange edge alone, from every place it can be. */
export const BOTTOM_EDGE_CASES: GalleryCase[] = [
  { look: 'At the top-right, orange facing right', alg: 'R2' },
  { look: 'In the front-right slot, orange facing right', alg: "R'" },
  { look: 'In the back-right slot, orange facing right', alg: 'R' },
  { look: 'At the top-front, orange facing front', alg: "U' R2" },
  { look: 'At the top-back, orange facing back', alg: 'U R2' },
  { look: 'At the top-left, orange facing left', alg: 'U2 R2' },
  { look: 'At the bottom-front, orange facing down', alg: "M' U' R2", note: "M' moves it up to the top-front, with orange facing front." },
  { look: 'At the bottom-back, orange facing down', alg: 'M U R2', note: 'M moves it up to the top-back, with orange facing back.' },
  { look: 'At the bottom-front, orange facing front', alg: 'M2 U R2' },
  { look: 'At the bottom-back, orange facing back', alg: "M2 U' R2" },
  { look: 'At the top-front, orange facing up', alg: "M' U R2", note: 'Orange faces up, so the edge is flipped. One slice turn moves it to the back, and then orange faces back.' },
  { look: 'At the top-back, orange facing up', alg: "M U' R2" },
  { look: 'At the top-right, orange facing up', alg: "U M' U R2" },
  { look: 'At the top-left, orange facing up', alg: "U M U' R2" },
  { look: 'In the front-right slot, orange facing front', alg: "R U M' U R2", note: 'The edge is flipped. R moves it to the top. Then solve it like the other cases with orange facing up.' },
  { look: 'In the back-right slot, orange facing back', alg: "R' U M' U R2" },
  { look: 'In its correct spot, but flipped', alg: "R2 U M' U R2", note: 'This is the longest case. Take the edge out, use a slice turn to flip it, and put it back.' },
]

export const FRONT_PAIR_CASES: GalleryCase[] = [
  {
    look: 'The pair is on the front face, orange facing you',
    alg: "R U' R'",
    note: 'Open the slot, move the pair above it, and close the slot. The pair is at the front-left, so the first R does not move it.',
  },
  {
    look: 'The pair is on the left face, orange facing left',
    alg: "R U2 R'",
    note: 'The same as the first case, but the pair is farther away, so you need U2.',
  },
  {
    look: 'The pair is at the front-right, orange facing up',
    alg: "r U R'",
    note: 'Use r. It moves the edge and the corner together, so they stay joined.',
  },
  {
    look: 'The corner is at the front-right with orange up, and the edge is at the top-back',
    alg: "R U R'",
    note: 'The pair is not joined yet. R opens the slot and also moves the corner up next to the edge.',
  },
  {
    look: 'The corner is at the front-left, and the edge is under it at the bottom-front',
    alg: "r U' R'",
    note: 'The pair is not joined yet. r moves the edge up next to the corner and also opens the slot.',
  },
  {
    look: 'The corner is at the front-right with orange up, and the edge is at the bottom-back',
    alg: "R M U R'",
    note: 'R moves the corner to the back. Then M moves the edge up next to it.',
  },
]

export const BACK_PAIR_CASES: GalleryCase[] = [
  { look: 'The pair is on the back face, orange facing back', alg: "R' U R" },
  { look: 'The pair is on the left face, orange facing left', alg: "R' U2 R" },
  { look: 'The pair is at the back-right, orange facing up', alg: "r' U' R" },
  { look: 'The corner is at the back-right with orange up, and the edge is at the top-front', alg: "R' U' R" },
  { look: 'The corner is at the back-left, and the edge is under it at the bottom-back', alg: "r' U R" },
]

export const STUCK_CASES: GalleryCase[] = [
  {
    look: 'The green-orange edge is in its slot, but flipped',
    alg: "R U' R' U2 r U R'",
    note: "R U' R' takes the edge out and joins it to the corner on top. Then U2 r U R' puts the pair in the correct way.",
  },
  {
    look: 'The edge is at the bottom-front, and the corner is in place but twisted',
    alg: "r U R' U' r U R'",
    note: "You use r U R' two times. The first time, it takes the corner out and joins it to the edge. U' turns the top. The second time, it puts the pair in.",
  },
  {
    look: 'The blue-orange edge is in its slot, but flipped',
    alg: "R' U R U2 r' U' R",
    note: 'This is the same idea as the first case, but for the back pair.',
  },
]

export const TWO_CORNERS: DemoDef = {
  title: 'Example: from the last pair to solved corners',
  scramble: "R U2 R' U' R U R' U'",
  steps: [
    {
      alg: "F' r' F' r F",
      note: "The front pair is joined and ready. The top corner at the front-right has yellow on top. You do not see yellow on the corner below it, so it is on the bottom. Top and bottom: this is the third way. After these turns, the Second Block is finished, and the corners are a Pi case.",
    },
    {
      alg: "U2 R' U' R' F R F' R U' R' U2 R",
      note: "One algorithm solves the Pi case. With the normal way, R U' R', the corners would be an H case.",
    },
  ],
}
