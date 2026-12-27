/** Turning a layer by swiping over it: from two points on the screen to a move. */

import type { Vec } from './arrows'
import type { MoveStr } from './moves'

export type Point = [x: number, y: number]
/** Where a point of the cube (in cubies from its middle) is on the screen; y goes up. */
export type Project = (p: Vec) => Point

export interface Sticker {
  /** Axis (0 x, 1 y, 2 z) and side of the face it is on. */
  axis: number
  side: 1 | -1
  /** Middle of the sticker. */
  at: Vec
}

const SURFACE = 1.5
const PLACES = [-1, 0, 1]

/** The turn of each layer, right-handed about x, y and z, for the layers at -1, 0 and 1. */
const LAYERS: MoveStr[][] = [
  ['L', 'M', "R'"],
  ['D', 'E', "U'"],
  ['B', "S'", "F'"],
]

const spanned = (a: Point, b: Point, c: Point) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

/** The sticker under a point of the screen, if there is one. */
export function stickerAt(project: Project, point: Point): Sticker | null {
  for (let axis = 0; axis < 3; axis++) {
    const [a, b] = [(axis + 1) % 3, (axis + 2) % 3]
    for (const side of [1, -1] as const) {
      for (const u of PLACES) {
        for (const v of PLACES) {
          const at: Vec = [0, 0, 0]
          at[axis] = side * SURFACE
          at[a] = u
          at[b] = v
          const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
            const c: Vec = [...at]
            c[a] += i / 2
            c[b] += j / 2
            return project(c)
          })
          // Seen from outside, the corners of a face go round to the left; a face that points away does not.
          if (side === -1) corners.reverse()
          if (corners.every((c, i) => spanned(c, corners[(i + 1) % 4], point) > 0)) return { axis, side, at }
        }
      }
    }
  }
  return null
}

/** The quarter turn that carries this sticker the way the finger went. */
export function swipeMove(project: Project, sticker: Sticker, swipe: Point): MoveStr {
  const start = project(sticker.at)
  let best = { along: 0, move: '' }
  for (const way of [(sticker.axis + 1) % 3, (sticker.axis + 2) % 3]) {
    const ahead: Vec = [...sticker.at]
    ahead[way] += 0.5
    const end = project(ahead)
    const [dx, dy] = [end[0] - start[0], end[1] - start[1]]
    const along = (dx * swipe[0] + dy * swipe[1]) / (Math.hypot(dx, dy) || 1)
    if (Math.abs(along) <= Math.abs(best.along)) continue
    // Turning about the third axis moves the sticker along this one.
    const about = 3 - sticker.axis - way
    const cyclic = (sticker.axis + 1) % 3 === way ? 1 : -1
    const direction = cyclic * sticker.side * Math.sign(along)
    const move = LAYERS[about][sticker.at[about] + 1]
    best = { along, move: direction > 0 ? move : move.endsWith("'") ? move.slice(0, -1) : `${move}'` }
  }
  return best.move
}

/** The same turn with the middle layer next to it: R becomes r. */
export const widened = (move: MoveStr): MoveStr => (/^[RLUDFB]/.test(move) ? move[0].toLowerCase() + move.slice(1) : move)
