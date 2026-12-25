/**
 * The top corners (CMLL).
 *
 * A case is what the four corners look like once turns of the top layer are
 * ignored: turning U first, or needing a U at the end, does not change which
 * case it is. That leaves 42 cases plus "already solved".
 */

import { CORNER_POSITIONS, type CodeMove, type Face, type StickerColor } from './block'
import type { CubeState } from './whole'

/** Codes of the corners that belong at UFR, URB, UBL, ULF. */
export type TopCorners = [number, number, number, number]

export function topCorners(c: CubeState): TopCorners | null {
  const four = c.corners.slice(0, 4) as TopCorners
  return four.every((code) => code < 12) ? four : null
}

const turnCorners = (four: TopCorners, m: CodeMove): TopCorners => four.map((c) => m.corner[c]) as TopCorners

/** The four codes written place by place: which piece is there, how twisted. */
function key(four: TopCorners): string {
  const at = ['', '', '', '']
  // Name pieces relative to the one in the first place, so a final U turn is ignored.
  const firstPiece = four.findIndex((c) => Math.floor(c / 3) === 0)
  four.forEach((c, piece) => {
    at[Math.floor(c / 3)] = `${(piece - firstPiece + 4) % 4}${c % 3}`
  })
  return at.join('')
}

/** One name per case, the same whichever way the top layer is turned. */
export function cmllSignature(four: TopCorners, u: CodeMove): string {
  const keys: string[] = []
  let s = four
  for (let i = 0; i < 4; i++) {
    keys.push(key(s))
    s = turnCorners(s, u)
  }
  return keys.sort()[0]
}

export function cornersSolved(four: TopCorners): boolean {
  return key(four) === '00102030'
}

/** Every corner has yellow on top, wherever it is. */
export function cornersOriented(four: TopCorners): boolean {
  return four.every((c) => c % 3 === 0)
}

export const AUF = ['', 'U', 'U2', "U'"]

/** The U turn that lines the case up with an algorithm, or null if it does not fit. */
export function lineUp(four: TopCorners, u: CodeMove, alg: CodeMove): string | null {
  let s = four
  for (const turn of AUF) {
    if (cornersSolved(turnCorners(s, alg))) return turn
    s = turnCorners(s, u)
  }
  return null
}

const COLOR_BY_FACE: Record<Face, StickerColor> = {
  U: 'yellow',
  D: 'white',
  F: 'green',
  B: 'blue',
  L: 'red',
  R: 'orange',
}

/** Stickers of the four top corners by place, then by face. */
export function cornerStickers(four: TopCorners): Record<string, Partial<Record<Face, StickerColor>>> {
  const out: Record<string, Partial<Record<Face, StickerColor>>> = {}
  four.forEach((code, piece) => {
    const home = CORNER_POSITIONS[piece]
    const place = CORNER_POSITIONS[Math.floor(code / 3)]
    const ori = code % 3
    out[place] = {}
    for (let k = 0; k < 3; k++) {
      out[place][place[(((k - ori) % 3) + 3) % 3] as Face] = COLOR_BY_FACE[home[k] as Face]
    }
  })
  return out
}
