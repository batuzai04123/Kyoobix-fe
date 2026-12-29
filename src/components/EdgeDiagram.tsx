import type { StickerColor } from '../cube/block'
import { readOrientation, type LseState } from '../cube/lse'
import { STICKER_HEX } from './Bits'

const S = 22
const G = 2
const at = (n: number) => 1 + n * (S + G)
const INK = 'var(--color-ink)'

function Tile({ x, y, w = S, h = S, color }: { x: number; y: number; w?: number; h?: number; color: StickerColor }) {
  return <rect x={x} y={y} width={w} height={h} rx="3" fill={STICKER_HEX[color]} stroke={INK} strokeOpacity={0.45} strokeWidth="0.8" />
}

/** Column and row of each edge place: the top layer from above, with the two bottom edges in front of it and behind it. */
const SPOT: Record<number, [col: number, row: number]> = { 0: [1, 3.3], 1: [2, 2.3], 2: [1, 1.3], 3: [0, 2.3], 4: [1, 4.6], 6: [1, 0] }

/**
 * The six places from above, green in front.
 * "bad": bad edges are dark. "sides": where the yellow-red and yellow-orange edges are.
 */
export function EdgeDiagram({ state, show, className, label }: { state: LseState; show: 'bad' | 'sides'; className?: string; label?: string }) {
  const o = readOrientation(state)
  const bad = new Set<number>(show === 'bad' ? [...o.badTop, ...o.badBottom] : [])
  const color = (place: number): StickerColor | null =>
    show === 'bad' ? null : state.edges[3] >> 1 === place ? 'red' : state.edges[1] >> 1 === place ? 'orange' : null
  return (
    <svg viewBox={`0 0 ${at(3)} ${at(5.6)}`} className={className} role="img" aria-label={label ?? 'The last six edges'}>
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2]
          .filter((c) => (r + c) % 2 === 0)
          .map((c) => <rect key={`${r}${c}`} x={at(c)} y={at(r + 1.3)} width={S} height={S} rx="3" fill="#dde1e6" />),
      )}
      {Object.entries(SPOT).map(([key, [c, r]]) => {
        const place = Number(key)
        const sticker = color(place)
        if (sticker) return <Tile key={key} x={at(c)} y={at(r)} color={sticker} />
        return <rect key={key} x={at(c)} y={at(r)} width={S} height={S} rx="3" fill={bad.has(place) ? INK : '#fff'} stroke={INK} strokeWidth="1.2" />
      })}
    </svg>
  )
}

const T = 9
const O = T + 4
const END = O + 3 * (S + G)
/** Places of the middle slice seen from the right side of the cube: the front is on the left. */
const CORNER: Record<number, [col: number, row: number]> = { 0: [0, 0], 2: [2, 0], 4: [0, 2], 6: [2, 2] }
/** The two colours of each edge that belongs in the slice, in the order of its home places. */
const SLICE = [
  { index: 0, home: 0, up: 'yellow', side: 'green' },
  { index: 2, home: 2, up: 'yellow', side: 'blue' },
  { index: 4, home: 4, up: 'white', side: 'green' },
  { index: 5, home: 6, up: 'white', side: 'blue' },
] as const

/** The middle slice on its own, seen from the right, with an arrow from each edge to its place. */
export function SliceDiagram({ state, className, label }: { state: LseState; className?: string; label?: string }) {
  const mid = (n: number) => O + n * (S + G) + S / 2
  return (
    <svg viewBox={`-1 -1 ${END + O + 2} ${END + O + 2}`} className={className} role="img" aria-label={label ?? 'The middle slice from the right'}>
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) => (
          <rect key={`${r}${c}`} x={O + c * (S + G)} y={O + r * (S + G)} width={S} height={S} rx="3" fill={r % 2 === 0 && c % 2 === 0 ? '#dde1e6' : '#f1f3f5'} />
        )),
      )}
      <Tile x={O + S + G} y={0} h={T} color="yellow" />
      <Tile x={O + S + G} y={END + 2} h={T} color="white" />
      <Tile x={0} y={O + S + G} w={T} color="green" />
      <Tile x={END + 2} y={O + S + G} w={T} color="blue" />
      {SLICE.map(({ index, up, side }) => {
        const [c, r] = CORNER[state.edges[index] >> 1]
        return (
          <g key={index}>
            <Tile x={O + c * (S + G)} y={r === 0 ? 0 : END + 2} h={T} color={up} />
            <Tile x={c === 0 ? 0 : END + 2} y={O + r * (S + G)} w={T} color={side} />
          </g>
        )
      })}
      {SLICE.map(({ index, home }) => {
        const place = state.edges[index] >> 1
        if (place === home) return null
        const [c1, r1] = CORNER[place]
        const [c2, r2] = CORNER[home]
        const [x1, y1, x2, y2] = [mid(c1), mid(r1), mid(c2), mid(r2)]
        const long = Math.hypot(x2 - x1, y2 - y1)
        const [ux, uy] = [(x2 - x1) / long, (y2 - y1) / long]
        const [bx, by] = [x2 - ux * 8, y2 - uy * 8]
        return (
          <g key={`to${home}`} stroke={INK} fill={INK}>
            <line x1={x1} y1={y1} x2={bx} y2={by} strokeWidth="2.6" />
            <path d={`M${x2} ${y2}L${bx - uy * 5} ${by + ux * 5}L${bx + uy * 5} ${by - ux * 5}Z`} stroke="none" />
          </g>
        )
      })}
    </svg>
  )
}
