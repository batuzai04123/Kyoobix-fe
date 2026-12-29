import { cornerStickers, type TopCorners } from '../cube/cmll'
import type { Face } from '../cube/block'
import { caseCorners, caseTitle, nameLinks, type CmllCase, type Link, type StickerAt } from '../content/cmll'
import type { Puzzle } from '../cube/puzzle'
import { STICKER_HEX } from './Bits'

const S = 22
const T = 9
const G = 2
const O = T + 4

const COL = { ULF: 0, UBL: 0, UFR: 2, URB: 2 } as const
const ROW = { UBL: 0, URB: 0, ULF: 2, UFR: 2 } as const
type Place = keyof typeof COL
const PLACES = Object.keys(COL) as Place[]

/** The lines are thin and let the stickers show through: the colours matter more. */
const LINK = { width: 2, opacity: 0.6 }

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
  links,
  arrows = false,
  className,
  label,
}: {
  corners: TopCorners
  size?: number
  /** Stickers to number 1, 2, 3 for recognition. */
  marks?: readonly StickerAt[]
  /** Grey out everything except yellow, to show only the twist. */
  yellowOnly?: boolean
  /** Lines between stickers, to show the pattern that a case is named after. */
  links?: readonly Link[]
  /** Give the lines an arrowhead at both ends: these two change places. */
  arrows?: boolean
  className?: string
  label?: string
}) {
  const stickers = cornerStickers(corners)
  const full = O * 2 + 3 * (S + G) + 2 - G
  // Numbers for side stickers stand outside them, so the colour stays visible.
  const pad = marks ? 15 : 1
  return (
    <svg viewBox={`${-pad} ${-pad} ${full + 2 * pad} ${full + 2 * pad}`} width={size} height={size} className={className} role="img" aria-label={label ?? 'Top corners'}>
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
      {links?.map(([a, b]) => {
        const [p, q] = [a, b].map(([place, face]) => {
          const { x, y, w, h } = spot(place, face)
          return { x: x + w / 2, y: y + h / 2 }
        })
        const long = Math.hypot(q.x - p.x, q.y - p.y)
        const [ux, uy] = [(q.x - p.x) / long, (q.y - p.y) / long]
        const head = (at: { x: number; y: number }, way: 1 | -1) => {
          const [bx, by] = [at.x - ux * way * 8, at.y - uy * way * 8]
          return `M${at.x} ${at.y}L${bx - uy * 4} ${by + ux * 4}L${bx + uy * 4} ${by - ux * 4}Z`
        }
        const line = { x1: p.x, y1: p.y, x2: q.x, y2: q.y, strokeLinecap: 'round' as const }
        const cut = arrows ? { x1: p.x + ux * 7, y1: p.y + uy * 7, x2: q.x - ux * 7, y2: q.y - uy * 7 } : {}
        return (
          <g key={[...a, ...b].join('')} opacity={LINK.opacity}>
            <line {...line} {...cut} stroke="#fff" strokeWidth={LINK.width + 1.6} />
            <line {...line} {...cut} stroke="var(--color-ink)" strokeWidth={LINK.width} />
            {arrows ? (
              <path d={head(q, 1) + head(p, -1)} fill="var(--color-ink)" stroke="#fff" strokeWidth="0.8" />
            ) : (
              [p, q].map((c) => <circle key={`${c.x} ${c.y}`} cx={c.x} cy={c.y} r={LINK.width + 0.4} fill="var(--color-ink)" stroke="#fff" strokeWidth="0.8" />)
            )}
          </g>
        )
      })}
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

/** The corners of a case, with the lines or the arrow that explain its name. */
export function CaseDiagram({ puzzle, kase, ...rest }: { puzzle: Puzzle; kase: CmllCase; size?: number; className?: string; label?: string }) {
  const corners = caseCorners(puzzle, kase.algs[0])
  return <CornerDiagram corners={corners} links={nameLinks(kase.group, corners)} arrows={kase.group === 'o'} label={caseTitle(kase)} {...rest} />
}
