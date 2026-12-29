import type { EdgePlace } from '../content/badEdges'

/** Size of one small cube in the picture. */
const K = 10
const FLAT = Math.sqrt(3) / 2
/** Half of a sticker; the rest is the dark gap. */
const H = 0.44

type Side = 'U' | 'F' | 'R' | 'D'
/** A point in space (right, up, front) on paper, seen from the front-right and above. */
const flat = (x: number, y: number, z: number) => `${((x - z) * FLAT * K).toFixed(2)},${(((x + z) / 2 - y) * K).toFixed(2)}`

/** A square on one side of the cube. a and b are its place on that side: right or front, and up or front. */
function square(side: Side, a: number, b: number, h = H, far = 1.5): string {
  const ends = [[-h, -h], [h, -h], [h, h], [-h, h]]
  return ends
    .map(([i, j]) => (side === 'U' ? flat(a + i, far, b + j) : side === 'D' ? flat(a + i, -far, b + j) : side === 'F' ? flat(a + i, b + j, far) : flat(far, b + j, a + i)))
    .join(' ')
}

const BODY = [flat(-1.5, 1.5, -1.5), flat(1.5, 1.5, -1.5), flat(1.5, -1.5, -1.5), flat(1.5, -1.5, 1.5), flat(-1.5, -1.5, 1.5), flat(-1.5, 1.5, 1.5)].join(' ')
const STICKERS = (['U', 'F', 'R'] as const).flatMap((side) =>
  [-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => ({ key: `${side}${a}${b}`, points: square(side, a, b) }))),
)
/** The stickers of each edge that can be seen from here. */
const SEEN: Record<Exclude<EdgePlace, 'DB'>, string[]> = {
  UF: ['U01', 'F01'],
  UR: ['U10', 'R01'],
  UB: ['U0-1'],
  UL: ['U-10'],
  DF: ['F0-1'],
}
/** The bottom-back edge is hidden, so its bottom sticker floats below the cube. */
const BELOW = square('D', 0, -1, 0.5, 3.75)

/**
 * The cube from the front-right, with the bad edges in colour. When the
 * bottom-back edge is bad, it is a tile below the cube.
 */
export function EdgeCube({ bad, label, className }: { bad: readonly EdgePlace[]; label: string; className?: string }) {
  const lit = new Set(bad.flatMap((p) => (p === 'DB' ? [] : SEEN[p])))
  return (
    <svg viewBox="-27 -31 54 71" className={className} role="img" aria-label={label}>
      <polygon points={BODY} fill="#10141d" stroke="#10141d" strokeWidth="1.6" strokeLinejoin="round" />
      {STICKERS.map(({ key, points }) => (
        <polygon key={key} points={points} fill={lit.has(key) ? 'var(--color-bad)' : '#4d5563'} />
      ))}
      {bad.includes('DB') && <polygon points={BELOW} fill="var(--color-bad)" stroke="#10141d" strokeWidth="1.2" strokeLinejoin="round" />}
    </svg>
  )
}
