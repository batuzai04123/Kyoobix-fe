/** Where a piece travels during a turn, as points around the cube. */

import { moveAmount, moveFamily, type MoveStr } from './moves'

export type Vec = [number, number, number]

const FACE: Record<string, Vec> = { U: [0, 1, 0], D: [0, -1, 0], R: [1, 0, 0], L: [-1, 0, 0], F: [0, 0, 1], B: [0, 0, -1] }

/** Centre of a position such as "UF", in cubies from the middle of the cube. */
export function positionVector(position: string): Vec {
  return [...position].reduce<Vec>((v, f) => v.map((x, i) => x + FACE[f][i]) as Vec, [0, 0, 0])
}

/** Axis (0 x, 1 y, 2 z) and direction of a clockwise quarter turn, right-handed. */
const TURN: Record<string, [axis: number, sign: 1 | -1]> = {
  R: [0, -1], r: [0, -1], x: [0, -1], L: [0, 1], l: [0, 1], M: [0, 1],
  U: [1, -1], y: [1, -1], D: [1, 1], F: [2, -1], z: [2, -1], B: [2, 1],
}

/** The position a piece reaches with this turn, e.g. "UF" with U is "UL". */
export function positionAfter(from: string, move: MoveStr): string {
  const [axis, sign] = TURN[moveFamily(move)]
  const [a, b] = [(axis + 1) % 3, (axis + 2) % 3]
  let p = positionVector(from)
  for (let n = moveAmount(move); n > 0; n--) {
    const q: Vec = [...p]
    q[a] = -sign * p[b]
    q[b] = sign * p[a]
    p = q
  }
  return Object.keys(FACE)
    .filter((f) => FACE[f].some((x, i) => x !== 0 && x === p[i]))
    .join('')
}

/** How far out the arrow runs: just clear of the cube's own edges. */
const CLEAR = 2.35

/**
 * The arc of a piece from `from` during `move`. It starts and ends at the
 * piece's surface and swings clear of the cube in between.
 */
export function turnPath(from: string, move: MoveStr, points = 40): Vec[] {
  const [axis, sign] = TURN[moveFamily(move)]
  const quarters = moveAmount(move)
  const total = sign * (quarters === 3 ? -1 : quarters) * (Math.PI / 2)
  const p = positionVector(from)
  const [a, b] = [(axis + 1) % 3, (axis + 2) % 3]
  const start = Math.atan2(p[b], p[a])
  const surface = Math.hypot(p[a], p[b]) + 0.55
  return Array.from({ length: points + 1 }, (_, i) => {
    const t = i / points
    const lift = 1 - (1 - Math.sin(Math.PI * t)) ** 3
    const r = surface + (CLEAR - surface) * lift
    const out: Vec = [0, 0, 0]
    out[axis] = p[axis]
    out[a] = r * Math.cos(start + total * t)
    out[b] = r * Math.sin(start + total * t)
    return out
  })
}
