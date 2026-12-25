import { cornerStickers, type TopCorners } from '../cube/cmll'
import type { Face } from '../cube/block'
import type { StickerAt } from '../content/cmll'
import { STICKER_HEX } from './Bits'

const S = 22
const T = 9
const G = 2
const O = T + 4

const COL = { ULF: 0, UBL: 0, UFR: 2, URB: 2 } as const
const ROW = { UBL: 0, URB: 0, ULF: 2, UFR: 2 } as const
type Place = keyof typeof COL
const PLACES = Object.keys(COL) as Place[]

function spot(place: Place, face: Face): { x: number; y: number; w: number; h: number } {
  const x = O + COL[place] * (S + G)
  const y = O + ROW[place] * (S + G)
  if (face === 'U') return { x, y, w: S, h: S }
  if (face === 'F') return { x, y: O + 3 * (S + G) + 2, w: S, h: T }
  if (face === 'B') return { x, y: 0, w: S, h: T }
  if (face === 'L') return { x: 0, y, w: T, h: S }
  return { x: O + 3 * (S + G) + 2, y, w: T, h: S }
}

/**
 * The top layer seen from above, green side towards you, with its side
 * stickers folded out flat. Edges are grey: they do not matter in this step.
 */
export function CornerDiagram({
  corners,
  size = 96,
  marks,
  yellowOnly = false,
  label,
}: {
  corners: TopCorners
  size?: number
  /** Stickers to number 1, 2, 3 for recognition. */
  marks?: readonly StickerAt[]
  /** Grey out everything except yellow, to show only the twist. */
  yellowOnly?: boolean
  label?: string
}) {
  const stickers = cornerStickers(corners)
  const full = O * 2 + 3 * (S + G) + 2 - G
  // Numbers for side stickers stand outside them, so the colour stays visible.
  const pad = marks ? 15 : 1
  return (
    <svg viewBox={`${-pad} ${-pad} ${full + 2 * pad} ${full + 2 * pad}`} width={size} height={size} role="img" aria-label={label ?? 'Top corners'}>
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) =>
          r % 2 === 0 && c % 2 === 0 ? null : (
            <rect
              key={`${r}${c}`}
              x={O + c * (S + G)}
              y={O + r * (S + G)}
              width={S}
              height={S}
              rx="3"
              fill={r === 1 && c === 1 ? '#dde1e6' : 'var(--color-masked)'}
              opacity={r === 1 && c === 1 ? 1 : 0.55}
            />
          ),
        ),
      )}
      {PLACES.flatMap((p) =>
        (Object.keys(stickers[p]) as Face[]).map((f) => {
          const { x, y, w, h } = spot(p, f)
          const color = stickers[p][f]!
          return (
            <rect
              key={p + f}
              x={x}
              y={y}
              width={w}
              height={h}
              rx="3"
              fill={yellowOnly && color !== 'yellow' ? 'var(--color-masked)' : STICKER_HEX[color]}
              stroke="var(--color-ink)"
              strokeOpacity={0.45}
              strokeWidth="0.8"
            />
          )
        }),
      )}
      {marks?.map(([p, f], i) => {
        const { x, y, w, h } = spot(p, f)
        const out = 12.5
        const cx = x + w / 2 + (f === 'R' ? out : f === 'L' ? -out : 0)
        const cy = y + h / 2 + (f === 'F' ? out : f === 'B' ? -out : 0)
        return (
          <g key={p + f}>
            <circle cx={cx} cy={cy} r="6.6" fill="#fff" stroke="var(--color-ink)" strokeWidth="1.2" />
            <text
              x={cx}
              y={cy + 3.3}
              textAnchor="middle"
              fontSize="9.2"
              fontWeight="700"
              fill="var(--color-ink)"
              fontFamily="var(--font-sans)"
            >
              {i + 1}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
