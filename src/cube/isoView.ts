/** Size of one small cube in the picture. */
const K = 10
const FLAT = Math.sqrt(3) / 2
/** Half of a sticker; the rest is the dark gap. */
const H = 0.44

export interface Sticker {
  side: 'U' | 'F' | 'R'
  /** The piece it is on, for example "UF", "DFR" or, for a centre, "F". */
  piece: string
}

/** A point in space (right, up, front) on paper, seen from the front-right and above. */
const flat = (x: number, y: number, z: number) => `${((x - z) * FLAT * K).toFixed(2)},${(((x + z) / 2 - y) * K).toFixed(2)}`

/** The outline of the whole cube. */
export const BODY = [flat(-1.5, 1.5, -1.5), flat(1.5, 1.5, -1.5), flat(1.5, -1.5, -1.5), flat(1.5, -1.5, 1.5), flat(-1.5, -1.5, 1.5), flat(-1.5, 1.5, 1.5)].join(' ')

const pieceAt = (x: number, y: number, z: number) =>
  (y > 0 ? 'U' : y < 0 ? 'D' : '') + (z > 0 ? 'F' : z < 0 ? 'B' : '') + (x > 0 ? 'R' : x < 0 ? 'L' : '')

/** The 27 stickers that can be seen from here. a and b are the place on a side: right or front, and up or front. */
export const STICKERS: (Sticker & { points: string })[] = (['U', 'F', 'R'] as const).flatMap((side) =>
  [-1, 0, 1].flatMap((a) =>
    [-1, 0, 1].map((b) => ({
      side,
      piece: side === 'U' ? pieceAt(a, 1, b) : side === 'F' ? pieceAt(a, b, 1) : pieceAt(1, b, a),
      points: [[-H, -H], [H, -H], [H, H], [-H, H]]
        .map(([i, j]) => (side === 'U' ? flat(a + i, 1.5, b + j) : side === 'F' ? flat(a + i, b + j, 1.5) : flat(1.5, b + j, a + i)))
        .join(' '),
    })),
  ),
)
