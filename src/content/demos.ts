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
  title: 'Worked solve: back square first (8 moves)',
  scramble: "L D' B U2 L U' F' U' L2",
  steps: [
    {
      alg: "r D'",
      note: 'Bottom edge. The white-red edge is at the back of the bottom layer. r swings it under the cube to the front, red facing you. D\' slides it left into its place: red on the left, white underneath.',
    },
    {
      alg: 'M',
      note: 'Back pair. The white-red-blue corner is already on top at the back-left, red facing up. Its partner, the blue-red edge, is at the bottom-back. M lifts the edge up the back until it sits right beside the corner. That is a pair.',
    },
    {
      alg: 'B',
      note: 'B turns the pair down the back-left side. The back square is finished, and from now on B and D turns would break it.',
    },
    {
      alg: "U'",
      note: 'Front pair. The green-red edge is standing at the back-right. U\' carries the white-red-green corner to the spot above it, and they join.',
    },
    {
      alg: "R' U",
      note: 'R\' lays the pair down on the top layer, red facing up. U carries it round to the front, just above its gap. Neither turn touches the square.',
    },
    { alg: "F'", note: 'F\' drops the pair in. First Block finished.' },
  ],
}

export const ROUTE_FRONT_FIRST: DemoDef = {
  title: 'Worked solve: front square first (9 moves)',
  scramble: "F' R' B D' B' r' B2 F2 L'",
  steps: [
    {
      alg: "B' D",
      note: 'Bottom edge. The white-red edge is at the back-right, red facing back. B\' turns it down to the bottom, D slides it across to the left.',
    },
    {
      alg: "F' U",
      note: 'The green-red edge and its corner are near the front-left, but turned the wrong way. Wrongly turned pieces have to come out and go back in. F\' sends the corner to the top and the edge to the bottom-front; U parks the corner above the gap, red facing up.',
    },
    {
      alg: "M'",
      note: 'M\' brings the edge up the front to sit beside the waiting corner. Pair made, lying on the top row of the front face.',
    },
    { alg: "F'", note: 'F\' turns the pair into its place. Front square finished. From now on F and D turns would break it.' },
    {
      alg: "R'",
      note: 'Back pair. The blue-red edge is on top at the front. R\' brings the white-red-blue corner up beside it. Pair made on the top layer.',
    },
    { alg: 'U2', note: 'U2 carries the pair to the back, above its gap.' },
    { alg: 'B', note: 'B drops it in. First Block finished.' },
  ],
}

export const ROUTE_SHORT: DemoDef = {
  title: 'Worked solve: a pair made on the bottom (7 moves)',
  scramble: "F M' B R' D r' U2 F' U'",
  steps: [
    { alg: "r D'", note: 'Bottom edge, the same way as in the first example: under the cube to the front, then left into place.' },
    {
      alg: "U' R2",
      note: 'The blue-red edge is at the bottom-back, red facing down. U\' moves the white-red-blue corner over the right side, R2 swings it down to the bottom-back-right, next to the edge. The pair lies along the bottom of the back face.',
    },
    { alg: "B'", note: 'B\' turns the bottom row of the back face up the left side. Back square finished.' },
    {
      alg: "r'",
      note: 'The white-red-green corner has been waiting above its gap all along, red facing up. r\' brings the green-red edge over the top to join it.',
    },
    { alg: "F'", note: 'F\' drops the pair in. Seven moves, which is also the shortest possible for this scramble.' },
  ],
}

/* ---------------- joining pieces: the last pair ---------------- */

export const PAIR_ON_TOP: DemoDef = {
  title: 'The pair is already made, on top',
  scramble: "F U'",
  steps: [
    { alg: 'U', note: 'The pair is lying on the top layer, red facing up. U carries it to the top row of the front face.' },
    { alg: "F'", note: 'F\' turns the top row of the front face down into the left column: the pair is home.' },
  ],
}

export const EDGE_ROUND_THE_MIDDLE: DemoDef = {
  title: 'The corner waits, the edge comes round the middle',
  scramble: "F r'",
  steps: [
    {
      alg: 'r',
      note: 'The corner sits above its gap with red facing up. The edge is at the bottom-front. r (or M\') brings the edge up the front to join it.',
    },
    { alg: "F'", note: 'F\' drops the pair in.' },
  ],
}

export const CORNER_COMES_UP: DemoDef = {
  title: 'The edge waits, the corner comes up',
  scramble: "F U' F",
  steps: [
    {
      alg: "F'",
      note: 'The edge is on top, at the right. The corner is at the bottom-front-right. F\' lifts the corner to the top, right beside the edge. The front gap is empty, so turning F costs nothing.',
    },
    { alg: 'U', note: 'U carries the new pair to the top row of the front face.' },
    { alg: "F'", note: 'F\' drops it in.' },
  ],
}

export const PAIR_ON_THE_RIGHT: DemoDef = {
  title: 'The pair is made, standing on the right',
  scramble: "F U' R'",
  steps: [
    { alg: 'R', note: 'The pair stands in the front-right column. R lays it down on the top layer.' },
    { alg: 'U', note: 'U carries it to the top row of the front face.' },
    { alg: "F'", note: 'F\' drops it in.' },
  ],
}

export const PAIR_ON_THE_BOTTOM: DemoDef = {
  title: 'Joining on the bottom row',
  scramble: "F' R2",
  steps: [
    {
      alg: 'R2',
      note: 'The edge lies at the bottom-front, red facing down. The corner is up at the top-back-right. R2 swings it down beside the edge.',
    },
    { alg: 'F', note: 'This time the pair is on the bottom row of the front face, so F (not F\') turns it up into the left column.' },
  ],
}

export const SLOT_TO_PIECE: DemoDef = {
  title: 'Take the gap to the piece',
  scramble: "D R' D'",
  steps: [
    {
      alg: 'D',
      note: 'Only the front corner is missing, and it is on the right side. Instead of fetching it, move the gap: D slides the whole bottom row along, still in one piece.',
    },
    { alg: 'R', note: 'R turns the corner down into the gap, next to the white-red edge.' },
    { alg: "D'", note: 'D\' slides the bottom row back. Everything is home.' },
  ],
}

export const BACK_PAIR_MIRROR: DemoDef = {
  title: 'The same idea at the back',
  scramble: "B' M'",
  steps: [
    { alg: 'M', note: 'The back corner waits on top at the back-left, red facing up. M lifts its edge up the back to join it.' },
    { alg: 'B', note: 'B turns the top row of the back face down into its left column. At the back, the inserting turns are B, B2 and B\'.' },
  ],
}

/* ---------------- frameworks: three moves from done ---------------- */

export const FRAME_SQUARE_PAIR: DemoDef = {
  title: 'Framework: a square and a made pair',
  scramble: "F U' R",
  steps: [
    { alg: "R' U F'", note: 'Lay the pair down, carry it over the gap, drop it in. Once you know this, "square plus a pair anywhere" means the block is as good as done.' },
  ],
}

export const FRAME_TWO_PAIRS: DemoDef = {
  title: 'Framework: bottom edge and two made pairs',
  scramble: 'B F U2',
  steps: [
    { alg: "U2 F'", note: 'The front pair is on top at the back. U2 carries it to the front, F\' drops it in.' },
    { alg: "B'", note: 'The back pair is lying on the bottom row of the back face. B\' turns it up into place.' },
  ],
}

export const FRAME_ONE_SLICE: DemoDef = {
  title: 'Framework: one slice turn makes both pairs',
  scramble: 'B F M',
  steps: [
    {
      alg: "M'",
      note: 'Both corners are waiting, one above the front gap and one below the back gap. Both edges are in the middle slice. One M\' joins both pairs at once.',
    },
    { alg: "F' B'", note: 'Two drops. Seeing this in inspection means you only plan as far as "edges into the middle slice".' },
  ],
}

export const FRAME_THREE_DROPS: DemoDef = {
  title: 'Framework: everything on the top row',
  scramble: "B' F D",
  steps: [
    { alg: "D'", note: 'The white-red edge is one turn from home.' },
    { alg: "F' B", note: 'Both pairs are made and sitting on top, above their gaps. F\' and B drop them in.' },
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
]
