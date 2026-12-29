/**
 * Every pattern of bad edges, and the way from each one to the arrow.
 * Two patterns count as the same when a turn of the top makes them equal.
 * badEdges.test.ts checks every path.
 */

/** Places of the last six edges: U is up, D is down, then front, right, back or left. */
export type EdgePlace = 'UF' | 'UR' | 'UB' | 'UL' | 'DF' | 'DB'

export interface BadPattern {
  bad: readonly EdgePlace[]
  /** The same in words. */
  look: string
  /** All moves from here until every edge is good. */
  alg: string
}

/** Both arrows. The good edge on top is opposite the bad edge on the bottom. */
export const ARROWS: readonly (BadPattern & { name: string })[] = [
  {
    name: 'Arrow to the front',
    bad: ['UL', 'UF', 'UR', 'DF'],
    look: 'The arrow points to the front. Bad edges: top-left, top-front, top-right and bottom-front',
    alg: "M' U M'",
  },
  {
    name: 'Arrow to the back',
    bad: ['UL', 'UB', 'UR', 'DB'],
    look: 'The arrow points to the back. Bad edges: top-left, top-back, top-right and bottom-back',
    alg: "M U M'",
  },
]

/** Four short ways to make an arrow, and the patterns that each one is for. */
export const TO_ARROW: readonly { setup: string; cases: readonly BadPattern[] }[] = [
  {
    setup: "M' U M",
    cases: [
      { bad: ['UB', 'DF'], look: 'One bad edge on top at the back, and one at the bottom-front', alg: "M' U M U M' U M'" },
      { bad: ['UF', 'UB'], look: 'Two bad edges on top, at the front and back, and none on the bottom', alg: "M' U M U' M' U M'" },
    ],
  },
  {
    setup: "M' U M'",
    cases: [
      { bad: ['UF', 'DB'], look: 'One bad edge on top at the front, and one at the bottom-back', alg: "M' U M' U M U M'" },
      { bad: ['UB', 'UL'], look: 'Two bad edges on top, at the back and left, and none on the bottom', alg: "M' U M' U2 M' U M'" },
      { bad: ['DF', 'DB'], look: 'No bad edges on top, two on the bottom', alg: "M' U M' U' M U M'" },
    ],
  },
  {
    setup: 'M2',
    cases: [{ bad: ['UB', 'UR', 'DF', 'DB'], look: 'Two bad edges on top, at the back and right, and two on the bottom', alg: "M2 U M' U M'" }],
  },
  {
    setup: "M' U2 M'",
    cases: [
      { bad: ['UL', 'UR', 'DF', 'DB'], look: 'Two bad edges on top, at the left and right, and two on the bottom', alg: "M' U2 M' U2 M U M'" },
      { bad: ['UF', 'UR', 'UB', 'UL'], look: 'Four bad edges on top, none on the bottom', alg: "M' U2 M' U2 M' U M'" },
    ],
  },
]

/** The only pattern that needs two steps before the arrow: it leads to the first picture of TO_ARROW. */
export const ALL_SIX: BadPattern & { setup: string } = {
  setup: "M' U M'",
  bad: ['UF', 'UR', 'UB', 'UL', 'DF', 'DB'],
  look: 'All six edges are bad',
  alg: "M' U M' U2 M' U M U M' U M'",
}
