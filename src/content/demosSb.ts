/** Second Block examples. secondBlockDemos.test.ts checks every claim in the notes. */

import type { GalleryCase } from '../components/CaseGallery'
import type { DemoDef } from './demos'

export const SB_FRONT_FIRST: DemoDef = {
  title: 'Worked solve: front square first (11 moves)',
  scramble: "R2 U' r' U2 M' r U' R U' M",
  steps: [
    {
      alg: "M2 U' R2",
      note: "Bottom edge. The white-orange edge is low at the back, orange facing back. M2 brings it up to the top front, U' takes it to the right side, and R2 turns it down into its place.",
    },
    {
      alg: "R'",
      note: "Front pair. The green-orange edge is on top at the back. Its corner is underneath at the back-right. R' lifts the corner up beside the edge, and they are a pair. The bottom edge rides along to the back-right slot; that is fine, it will come back.",
    },
    {
      alg: "U' R2 U2",
      note: "U' moves the pair clear of the right layer. R2 swings the bottom edge round to the front-right slot. U2 sets the pair down on top of it. The square is built, standing on its side.",
    },
    { alg: "R'", note: "R' lays the square down. Front square finished." },
    {
      alg: "r'",
      note: "Back pair. The blue-orange edge is at the bottom-back and its corner is right above it on the left. r' lifts the edge up beside the corner, and opens the back-right slot in the same turn.",
    },
    { alg: 'U R', note: 'U brings the pair over the open slot and R closes it. Second Block finished.' },
  ],
}

export const SB_BACK_FIRST: DemoDef = {
  title: 'Worked solve: back square first (11 moves)',
  scramble: "r2 U' r U' R' U2 M U' r' U2 M'",
  steps: [
    { alg: 'R2', note: 'Bottom edge. It is on top at the right with orange facing right. R2 turns it straight down.' },
    {
      alg: "U2 R' U'",
      note: "Back pair. The blue-orange edge is at the bottom-front, one M' away from the top front. So the corner has to be waiting there. U2 takes the corner to the left where R cannot reach it, R' parks the bottom edge in the back-right slot, and U' brings the corner to the front.",
    },
    { alg: "M'", note: "M' lifts the edge up beside the corner. Pair made, standing on the front face." },
    { alg: "U' R", note: "U' puts the pair on top of the parked bottom edge, and R turns all three home. Back square finished." },
    {
      alg: "U'",
      note: "Front pair. U' sets the corner at the front-right with orange facing up, while the green-orange edge goes to the back.",
    },
    { alg: 'R', note: 'R lifts the corner up beside the edge and opens the front-right slot.' },
    { alg: "U R'", note: "U brings the pair over the slot, R' closes it. Second Block finished." },
  ],
}

export const SB_PAIR_FIRST: DemoDef = {
  title: 'Worked solve: pair first (8 moves)',
  scramble: "R U r' U' R' U' M U2",
  steps: [
    {
      alg: "U2 M'",
      note: "The bottom edge is in the back-right slot with orange facing right: one R from home. Leave it there. The blue-orange edge and its corner are both on top, so join them first. U2 sends the corner to the back-left, and M' tips the edge over the back beside it.",
    },
    { alg: 'U R', note: 'U puts the pair on top of the waiting bottom edge. One R brings all three home: a square in four moves.' },
    {
      alg: 'U r',
      note: 'U carries the last corner to the front-left. r lifts the green-orange edge from underneath to stand beside it, and opens the front slot.',
    },
    { alg: "U' R'", note: "U' over the slot, R' closed. Second Block finished." },
  ],
}

export const FB_PLUS_EDGE: DemoDef = {
  title: 'Planned together: First Block and the bottom-right edge (7 moves)',
  scramble: "U L2 B' U2 L B' L F2 L D2 F' R2 U2 B' U2 B D2 R2 U2 L2 F'",
  steps: [
    { alg: 'U B2 U', note: 'Front pair made. White-red-green and green-red are joined.' },
    { alg: "L'", note: 'The blue-red edge slides into its place.' },
    { alg: 'D', note: 'D brings the bottom row round to meet it: back square finished.' },
    { alg: 'F2', note: 'F2 drops the front pair in. First Block finished in six moves, the shortest there is for this scramble.' },
    {
      alg: "R'",
      note: "Now look right. The white-orange edge is already in the front-right slot, orange facing right. R' puts it home. Seen in inspection, this seventh move costs no thinking at all, and the Second Block starts one step ahead.",
    },
  ],
}

/** The white-orange edge alone, from every place it can be. */
export const BOTTOM_EDGE_CASES: GalleryCase[] = [
  { look: 'Top right, orange facing right', alg: 'R2' },
  { look: 'Front-right slot, orange facing right', alg: "R'" },
  { look: 'Back-right slot, orange facing right', alg: 'R' },
  { look: 'Top front, orange facing front', alg: "U' R2" },
  { look: 'Top back, orange facing back', alg: 'U R2' },
  { look: 'Top left, orange facing left', alg: 'U2 R2' },
  { look: 'Bottom front, orange facing down', alg: "M' U' R2", note: "M' brings it up to the top front with orange facing front." },
  { look: 'Bottom back, orange facing down', alg: 'M U R2', note: 'M brings it up to the top back with orange facing back.' },
  { look: 'Bottom front, orange facing front', alg: 'M2 U R2' },
  { look: 'Bottom back, orange facing back', alg: "M2 U' R2" },
  { look: 'Top front, orange facing up', alg: "M' U R2", note: 'Orange up is the wrong way. Tip it over the back with one slice turn and it faces back instead.' },
  { look: 'Top back, orange facing up', alg: "M U' R2" },
  { look: 'Top right, orange facing up', alg: "U M' U R2" },
  { look: 'Top left, orange facing up', alg: "U M U' R2" },
  { look: 'Front-right slot, orange facing front', alg: "R U M' U R2", note: 'Wrong way round in a slot: R takes it to the top, then it is a normal "orange up" case.' },
  { look: 'Back-right slot, orange facing back', alg: "R' U M' U R2" },
  { look: 'In its own place but flipped', alg: "R2 U M' U R2", note: 'The longest case. Take it out, tip it over with the slice, put it back.' },
]

export const FRONT_PAIR_CASES: GalleryCase[] = [
  {
    look: 'Pair standing on the front face, orange facing you',
    alg: "R U' R'",
    note: "Open the slot, bring the pair over it, close. The pair is out of R's way at the front-left, so the first R cannot break it.",
  },
  {
    look: 'Pair standing on the left face, orange facing left',
    alg: "R U2 R'",
    note: 'The same insert from further round.',
  },
  {
    look: 'Pair lying flat at the front-right, orange facing up',
    alg: "r U R'",
    note: 'Use the wide r. It tips edge and corner over the back together, so they stay joined.',
  },
  {
    look: 'Corner at the front-right with orange up, edge at the top back',
    alg: "R U R'",
    note: 'Not joined yet. The R that opens the slot also lifts the corner up beside the edge.',
  },
  {
    look: 'Corner at the front-left, edge under it at the bottom front',
    alg: "r U' R'",
    note: 'Not joined yet. r lifts the edge up beside the corner and opens the slot in one turn.',
  },
  {
    look: 'Corner at the front-right with orange up, edge at the bottom back',
    alg: "R M U R'",
    note: 'R puts the corner at the back; M brings the edge up to meet it.',
  },
]

export const BACK_PAIR_CASES: GalleryCase[] = [
  { look: 'Pair standing on the back face, orange facing back', alg: "R' U R" },
  { look: 'Pair standing on the left face, orange facing left', alg: "R' U2 R" },
  { look: 'Pair lying flat at the back-right, orange facing up', alg: "r' U' R" },
  { look: 'Corner at the back-right with orange up, edge at the top front', alg: "R' U' R" },
  { look: 'Corner at the back-left, edge under it at the bottom back', alg: "r' U R" },
]

export const STUCK_CASES: GalleryCase[] = [
  {
    look: 'Green-orange edge in its slot, but flipped',
    alg: "R U' R' U2 r U R'",
    note: "R U' R' pulls the edge out, and the corner on top joins it on the way. U2 r U R' puts the pair back the right way round.",
  },
  {
    look: 'Edge at the bottom front, corner in its place but twisted',
    alg: "r U R' U' r U R'",
    note: "The same three turns twice. r U R' takes the corner out and joins it to the edge, U' repositions, r U R' puts them in.",
  },
  {
    look: 'Blue-orange edge in its slot, but flipped',
    alg: "R' U R U2 r' U' R",
    note: 'The mirror image of the first case, for the back.',
  },
]
