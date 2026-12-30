/**
 * Worked examples used in the lessons. Every one is checked by
 * demos.test.ts: the setup must give the described starting position and
 * the steps must finish the First Block.
 */

export interface DemoDef {
  title: string
  scramble: string
  steps: { alg: string; note: string }[]
}

/* ---------------- full solves: bottom edge, square, last pair ---------------- */

export const ROUTE_BACK_FIRST: DemoDef = {
  title: 'Example 1: back square first (8 moves)',
  scramble: "L D' B U2 L U' F' U' L2",
  steps: [
    {
      alg: "r D'",
      note: "Bottom edge. The white-red edge is in the bottom layer at the back. r moves it along the bottom to the front, with red facing you. Then D' moves it to the left. Now red faces left and white faces down.",
    },
    {
      alg: 'M',
      note: 'Back pair. The white-red-blue corner is on top at the back-left, with red facing up. The blue-red edge is at the bottom-back. M moves the edge up, right next to the corner. Now they are a pair.',
    },
    {
      alg: 'B',
      note: 'B turns the pair down into the back-left. The back square is finished. From now on, B and D turns would break it.',
    },
    {
      alg: "U'",
      note: "Front pair. The green-red edge is at the back-right. U' moves the white-red-green corner above it, and they join.",
    },
    {
      alg: "R' U",
      note: "R' brings the pair to the top layer, with red facing up. U moves it to the front, above its slot. These two turns do not move the square.",
    },
    { alg: "F'", note: "F' puts the pair in. The First Block is finished." },
  ],
}

export const ROUTE_FRONT_FIRST: DemoDef = {
  title: 'Example 2: front square first (9 moves)',
  scramble: "F' R' B D' B' r' B2 F2 L'",
  steps: [
    {
      alg: "B' D",
      note: "Bottom edge. The white-red edge is at the back-right, with red facing back. B' moves it to the bottom. Then D moves it to the left.",
    },
    {
      alg: "F' U",
      note: "The green-red edge and its corner are near the front-left, but they are turned the wrong way. So you must take them out first. F' moves the corner to the top and the edge to the bottom-front. U moves the corner above its slot, with red facing up.",
    },
    {
      alg: "M'",
      note: "M' moves the edge up, next to the corner. Now they are a pair, on the top row of the front face.",
    },
    { alg: "F'", note: "F' puts the pair in place. The front square is finished. From now on, F and D turns would break it." },
    {
      alg: "R'",
      note: "Back pair. The blue-red edge is on top at the front. R' moves the white-red-blue corner up next to it. Now they are a pair on the top layer.",
    },
    { alg: 'U2', note: 'U2 moves the pair to the back, above its slot.' },
    { alg: 'B', note: 'B puts it in. The First Block is finished.' },
  ],
}

export const ROUTE_SHORT: DemoDef = {
  title: 'Example 3: make a pair on the bottom (7 moves)',
  scramble: "F M' B R' D r' U2 F' U'",
  steps: [
    { alg: "r D'", note: 'Bottom edge. This is the same as in example 1: along the bottom to the front, then left.' },
    {
      alg: "U' R2",
      note: "The blue-red edge is at the bottom-back, with red facing down. U' moves the white-red-blue corner to the right side. R2 moves it down to the bottom-back-right, next to the edge. Now they are a pair on the bottom row of the back face.",
    },
    { alg: "B'", note: "B' turns the pair up into the back-left. The back square is finished." },
    {
      alg: "r'",
      note: "The white-red-green corner is already above its slot, with red facing up. r' moves the green-red edge over the top to join it.",
    },
    { alg: "F'", note: "F' puts the pair in. This solution has seven moves, and that is the fewest possible for this scramble." },
  ],
}

/* ---------------- joining pieces: the last pair ---------------- */

export const PAIR_ON_TOP: DemoDef = {
  title: 'The pair is already joined, on top',
  scramble: "F U'",
  steps: [
    { alg: 'U', note: 'The pair is on the top layer, with red facing up. U moves it to the top row of the front face.' },
    { alg: "F'", note: "F' turns the pair down into the left column. It is in place." },
  ],
}

export const EDGE_ROUND_THE_MIDDLE: DemoDef = {
  title: 'The corner stays, and the edge comes through the middle slice',
  scramble: "F r'",
  steps: [
    {
      alg: 'r',
      note: "The corner is above its slot, with red facing up. The edge is at the bottom-front. r (or M') moves the edge up to join it.",
    },
    { alg: "F'", note: "F' puts the pair in." },
  ],
}

export const CORNER_COMES_UP: DemoDef = {
  title: 'The edge stays, and the corner comes up',
  scramble: "F U' F",
  steps: [
    {
      alg: "F'",
      note: "The edge is on top, at the right. The corner is at the bottom-front-right. F' moves the corner to the top, right next to the edge. The front slot is empty, so it is safe to turn F.",
    },
    { alg: 'U', note: 'U moves the new pair to the top row of the front face.' },
    { alg: "F'", note: "F' puts it in." },
  ],
}

export const PAIR_ON_THE_RIGHT: DemoDef = {
  title: 'The pair is joined, on the right',
  scramble: "F U' R'",
  steps: [
    { alg: 'R', note: 'The pair is in the front-right column. R moves it to the top layer.' },
    { alg: 'U', note: 'U moves it to the top row of the front face.' },
    { alg: "F'", note: "F' puts it in." },
  ],
}

export const PAIR_ON_THE_BOTTOM: DemoDef = {
  title: 'Join the pair on the bottom row',
  scramble: "F' R2",
  steps: [
    {
      alg: 'R2',
      note: 'The edge is at the bottom-front, with red facing down. The corner is at the top-back-right. R2 moves it down, next to the edge.',
    },
    { alg: 'F', note: "Now the pair is on the bottom row of the front face. So use F (not F') to turn it up into the left column." },
  ],
}

export const SLOT_TO_PIECE: DemoDef = {
  title: 'Move the slot to the piece',
  scramble: "D R' D'",
  steps: [
    {
      alg: 'D',
      note: 'Only the front corner is missing, and it is on the right side. You do not need to bring the corner to the slot. D moves the slot to the corner instead. The other pieces of the bottom row stay joined.',
    },
    { alg: 'R', note: 'R turns the corner down into the slot, next to the white-red edge.' },
    { alg: "D'", note: "D' moves the bottom row back. All pieces are in place." },
  ],
}

export const BACK_PAIR_MIRROR: DemoDef = {
  title: 'The same idea at the back',
  scramble: "B' M'",
  steps: [
    { alg: 'M', note: 'The back corner is on top at the back-left, with red facing up. M moves its edge up to join it.' },
    { alg: 'B', note: "B turns the top row of the back face down into its left column. For the back pair, you use B, B2 or B'." },
  ],
}

/* ---------------- frameworks: three moves from done ---------------- */

export const FRAME_SQUARE_PAIR: DemoDef = {
  title: 'Framework: a square and a joined pair',
  scramble: "F U' R",
  steps: [
    { alg: "R' U F'", note: "R' moves the pair to the top. U moves it above its slot. F' puts it in. When you know this, you can finish the block from any position with a square and a joined pair." },
  ],
}

export const FRAME_TWO_PAIRS: DemoDef = {
  title: 'Framework: the bottom edge and two joined pairs',
  scramble: 'B F U2',
  steps: [
    { alg: "U2 F'", note: "The front pair is on top at the back. U2 moves it to the front, and F' puts it in." },
    { alg: "B'", note: "The back pair is on the bottom row of the back face. B' turns it up into place." },
  ],
}

export const FRAME_ONE_SLICE: DemoDef = {
  title: 'Framework: one slice turn makes both pairs',
  scramble: 'B F M',
  steps: [
    {
      alg: "M'",
      note: "One corner is above the front slot, and the other is below the back slot. Both edges are in the middle slice. One M' joins both pairs at the same time.",
    },
    { alg: "F' B'", note: "F' and B' put the two pairs in. When you know this framework, you can stop planning when both edges are in the middle slice." },
  ],
}

export const FRAME_THREE_DROPS: DemoDef = {
  title: 'Framework: both pairs on the top row',
  scramble: "B' F D",
  steps: [
    { alg: "D'", note: 'The white-red edge needs one turn to be in place.' },
    { alg: "F' B", note: "Both pairs are joined and are above their slots. F' and B put them in." },
  ],
}

/* ---------------- one turn before the square, for the last two pieces ---------------- */

export const PREPARE_BACK_PAIR: DemoDef = {
  title: "Prepare the back pair before you make the square",
  scramble: "B R' D' R",
  steps: [
    {
      alg: "R'",
      note: "D can make the front square now. But look at the last two pieces first. The white-red-blue corner is at the bottom-back-right, so D would move it away. The blue-red edge is at the front-right. R' moves the corner up and the edge down to the bottom-right.",
    },
    { alg: 'D', note: 'D makes the front square. It also moves the blue-red edge to the bottom-back.' },
    { alg: 'R', note: 'R brings the corner back down. Now it is next to the edge, and they are a pair.' },
    { alg: "B'", note: "B' puts the pair in. The First Block is finished." },
  ],
}

export const ALL_DEMOS: DemoDef[] = [
  ROUTE_BACK_FIRST,
  ROUTE_FRONT_FIRST,
  ROUTE_SHORT,
  PAIR_ON_TOP,
  EDGE_ROUND_THE_MIDDLE,
  CORNER_COMES_UP,
  PAIR_ON_THE_RIGHT,
  PAIR_ON_THE_BOTTOM,
  SLOT_TO_PIECE,
  BACK_PAIR_MIRROR,
  FRAME_SQUARE_PAIR,
  FRAME_TWO_PAIRS,
  FRAME_ONE_SLICE,
  FRAME_THREE_DROPS,
  PREPARE_BACK_PAIR,
]
