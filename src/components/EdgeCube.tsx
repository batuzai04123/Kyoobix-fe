import type { EdgePlace } from '../content/badEdges'

/** Size of one small cube in the picture. */
const K = 10
const FLAT = Math.sqrt(3) / 2
/** Half of a sticker; the rest is the dark gap. */
const H = 0.44

type Side = 'U' | 'F' | 'R'
/** A point in space (right, up, front) on paper, seen from the front-right and above. */
const flat = (x: number, y: number, z: number) => `${((x - z) * FLAT * K).toFixed(2)},${(((x + z) / 2 - y) * K).toFixed(2)}`

/** A square on one side of the cube. a and b are its place on that side: right or front, and up or front. */
function square(side: Side, a: number, b: number): string {
  const ends = [[-H, -H], [H, -H], [H, H], [-H, H]]
  return ends
    .map(([i, j]) => (side === 'U' ? flat(a + i, 1.5, b + j) : side === 'F' ? flat(a + i, b + j, 1.5) : flat(1.5, b + j, a + i)))
    .join(' ')
}

const BODY = [flat(-1.5, 1.5, -1.5), flat(1.5, 1.5, -1.5), flat(1.5, -1.5, -1.5), flat(1.5, -1.5, 1.5), flat(-1.5, -1.5, 1.5), flat(-1.5, 1.5, 1.5)].join(' ')
const STICKERS = (['U', 'F', 'R'] as const).flatMap((side) =>
  [-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => ({ key: `${side}${a}${b}`, points: square(side, a, b) }))),
)
/** The stickers of each edge that can be seen from here. The other edges are always enough to know a case without DB. */
const SEEN: Record<EdgePlace, string[]> = {
  UF: ['U01', 'F01'],
  UR: ['U10', 'R01'],
  UB: ['U0-1'],
  UL: ['U-10'],
  DF: ['F0-1'],
  DB: [],
}

/** The cube as the reader holds it, from the front-right, with the bad edges in colour. */
export function EdgeCube({ bad, label, className }: { bad: readonly EdgePlace[]; label: string; className?: string }) {
  const lit = new Set(bad.flatMap((p) => SEEN[p]))
  return (
    <svg viewBox="-27 -31 54 62" className={className} role="img" aria-label={label}>
      <polygon points={BODY} fill="#10141d" stroke="#10141d" strokeWidth="1.6" strokeLinejoin="round" />
      {STICKERS.map(({ key, points }) => (
        <polygon key={key} points={points} fill={lit.has(key) ? 'var(--color-bad)' : '#4d5563'} />
      ))}
    </svg>
  )
}
