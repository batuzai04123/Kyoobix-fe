/**
 * The whole cube, read step by step: is each block built, are the top
 * corners solved, is everything solved?
 *
 * Works with "frames" like features.ts does: every piece position and
 * orientation belongs to exactly one of the 24 whole-cube turns, and pieces
 * that share a frame sit together the way they do on a solved cube. That
 * makes the checks independent of how the cube is being held, which is what
 * lets a pasted solution with rotations in it be split into steps.
 */

import { CENTER_POSITIONS, HOLD_PATTERN, PIECE, type CodeMove, type PatternData, type PieceId } from './block'
import { allRotations } from './features'

/** Codes of every piece, indexed by the place it belongs. */
export interface CubeState {
  edges: number[]
  corners: number[]
  /** Which face each centre is on now. */
  centers: number[]
}

export function readCube(data: PatternData): CubeState {
  const read = (at: number[], orbit: { pieces: number[]; orientation: number[] }, n: number) =>
    at.map((piece) => {
      const pos = orbit.pieces.indexOf(piece)
      return pos * n + orbit.orientation[pos]
    })
  return {
    edges: read(HOLD_PATTERN.edgesAt, data.EDGES, 2),
    corners: read(HOLD_PATTERN.cornersAt, data.CORNERS, 3),
    centers: HOLD_PATTERN.centersAt.map((piece) => data.CENTERS.pieces.indexOf(piece)),
  }
}

export interface WholeFrames {
  rotations: CodeMove[]
  /** edge[home][code] and corner[home][code]: index of the matching rotation. */
  edge: Uint8Array[]
  corner: Uint8Array[]
}

export function buildWholeFrames(x: CodeMove, y: CodeMove): WholeFrames {
  const rotations = allRotations(x, y)
  const table = (homes: number, n: number, pick: (r: CodeMove) => Uint8Array) =>
    Array.from({ length: homes }, (_, home) => {
      const t = new Uint8Array(24)
      rotations.forEach((r, i) => (t[pick(r)[home * n]] = i))
      return t
    })
  return { rotations, edge: table(12, 2, (r) => r.edge), corner: table(8, 3, (r) => r.corner) }
}

/** A set of pieces, by home place, that should share one frame. */
interface Group {
  edges: number[]
  corners: number[]
  center: number | null
}

const L = CENTER_POSITIONS.indexOf('L')
const R = CENTER_POSITIONS.indexOf('R')

function blockGroup(ids: PieceId[], center: number): Group {
  const homes = (kind: string) => ids.filter((id) => PIECE[id].kind === kind).map((id) => PIECE[id].homePosition)
  return { edges: homes('edge'), corners: homes('corner'), center }
}

export const LEFT_BLOCK = blockGroup(['DL', 'FL', 'BL', 'DLF', 'DLB'], L)
export const RIGHT_BLOCK = blockGroup(['DR', 'FR', 'BR', 'DRF', 'DRB'], R)
/** UFR, URB, UBL, ULF */
export const TOP_CORNERS: Group = { edges: [], corners: [0, 1, 2, 3], center: null }

function turned(g: Group, r: CodeMove): Group {
  return {
    edges: g.edges.map((h) => r.edge[h * 2] >> 1),
    corners: g.corners.map((h) => Math.floor(r.corner[h * 3] / 3)),
    center: g.center === null ? null : r.center[g.center],
  }
}

/** The frame the group shares, or null when it is not together. */
export function groupFrame(c: CubeState, f: WholeFrames, g: Group): number | null {
  const frames = [...g.edges.map((h) => f.edge[h][c.edges[h]]), ...g.corners.map((h) => f.corner[h][c.corners[h]])]
  if (frames.some((x) => x !== frames[0])) return null
  if (g.center !== null && c.centers[g.center] !== f.rotations[frames[0]].center[g.center]) return null
  return frames[0]
}

export interface Progress {
  /** Red block and orange block on their own sides, as held in the course. */
  fb: boolean
  sb: boolean
  /** Top corners right relative to each other; a U turn may still be needed. */
  corners: boolean
  solved: boolean
}

/** Progress in the course's own hold (yellow top, green front, red left). */
export function readProgress(c: CubeState, f: WholeFrames): Progress {
  const fb = groupFrame(c, f, LEFT_BLOCK) === 0
  const sb = groupFrame(c, f, RIGHT_BLOCK) === 0
  return { fb, sb, corners: fb && sb && groupFrame(c, f, TOP_CORNERS) !== null, solved: isSolved(c, f) }
}

export function isSolved(c: CubeState, f: WholeFrames): boolean {
  const frame = f.edge[0][c.edges[0]]
  return (
    c.edges.every((code, h) => f.edge[h][code] === frame) &&
    c.corners.every((code, h) => f.corner[h][code] === frame) &&
    c.centers.every((pos, h) => pos === f.rotations[frame].center[h])
  )
}

export interface Split {
  /** Number of moves made when each step was finished; null if it never was. */
  fb: number | null
  sb: number | null
  corners: number | null
  solved: number | null
}

/**
 * Find where each Roux step ends in a solve, whatever colours were used and
 * however the cube was held. states[i] is the cube after i moves.
 */
export function splitSolve(states: readonly CubeState[], f: WholeFrames): Split {
  const out: Split = { fb: null, sb: null, corners: null, solved: null }
  const solvedAt = states.findIndex((s) => isSolved(s, f))
  out.solved = solvedAt < 0 ? null : solvedAt

  const pairs = f.rotations.map((r) => ({
    left: turned(LEFT_BLOCK, r),
    right: turned(RIGHT_BLOCK, r),
    top: turned(TOP_CORNERS, r),
  }))
  const both = (s: CubeState, p: (typeof pairs)[number]) => {
    const a = groupFrame(s, f, p.left)
    return a !== null && a === groupFrame(s, f, p.right)
  }
  const at = states.findIndex((s) => pairs.some((p) => both(s, p)))
  if (at < 0) {
    const one = states.findIndex((s) => pairs.some((p) => groupFrame(s, f, p.left) !== null))
    out.fb = one < 0 ? null : one
    return out
  }
  out.sb = at
  // The same two blocks can be described two ways round; take whichever
  // reading has a block that was standing earliest.
  const candidates = pairs.filter((p) => both(states[at], p))
  let best = candidates[0]
  let first = at
  for (const p of candidates) {
    let i = at
    while (i > 0 && groupFrame(states[i - 1], f, p.left) !== null) i--
    if (i < first) {
      first = i
      best = p
    }
  }
  out.fb = first
  const corners = states.findIndex((s, i) => i >= at && both(s, best) && groupFrame(s, f, best.top) !== null)
  out.corners = corners < 0 ? null : corners
  return out
}
