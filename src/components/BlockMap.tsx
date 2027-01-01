import type { BlockId, PieceId } from '../cube/block'
import type { BlockFeatures } from '../cube/features'
import { joinedGroups } from '../cube/features'

/**
 * A block unfolded. The First Block is seen from the red side: the 2x3 of red stickers,
 * with the blue stickers folded out on the left (back), the green ones on
 * the right (front) and the white ones underneath. The Second Block is the
 * mirror image, seen from the orange side: green on the left, blue on the right.
 *
 *   filled   the piece is home
 *   outlined the piece is joined to its neighbour but not home yet
 *   grey     the piece is still loose
 */

type PieceState = 'home' | 'joined' | 'loose'

interface Cell {
  piece: PieceId | 'center'
  x: number
  y: number
  w: number
  h: number
  color: string
}

const S = 36 // sticker size
const G = 4 // gap between stickers
const FOLD = 9 // gap where the net folds
const SIDE = 17 // width of the folded-out side stickers

const colX = [SIDE + FOLD, SIDE + FOLD + S + G, SIDE + FOLD + 2 * (S + G)]
const rowY = [0, S + G]
const backX = 0
const frontX = SIDE + FOLD + 3 * S + 2 * G + FOLD
const underY = 2 * S + G + FOLD

const RED = 'var(--color-st-red)'
const BLUE = 'var(--color-st-blue)'
const GREEN = 'var(--color-st-green)'
const WHITE = 'var(--color-st-white)'

const CELLS: Cell[] = [
  { piece: 'BL', x: colX[0], y: rowY[0], w: S, h: S, color: RED },
  { piece: 'BL', x: backX, y: rowY[0], w: SIDE, h: S, color: BLUE },
  { piece: 'center', x: colX[1], y: rowY[0], w: S, h: S, color: RED },
  { piece: 'FL', x: colX[2], y: rowY[0], w: S, h: S, color: RED },
  { piece: 'FL', x: frontX, y: rowY[0], w: SIDE, h: S, color: GREEN },
  { piece: 'DLB', x: colX[0], y: rowY[1], w: S, h: S, color: RED },
  { piece: 'DLB', x: backX, y: rowY[1], w: SIDE, h: S, color: BLUE },
  { piece: 'DLB', x: colX[0], y: underY, w: S, h: SIDE, color: WHITE },
  { piece: 'DL', x: colX[1], y: rowY[1], w: S, h: S, color: RED },
  { piece: 'DL', x: colX[1], y: underY, w: S, h: SIDE, color: WHITE },
  { piece: 'DLF', x: colX[2], y: rowY[1], w: S, h: S, color: RED },
  { piece: 'DLF', x: frontX, y: rowY[1], w: SIDE, h: S, color: GREEN },
  { piece: 'DLF', x: colX[2], y: underY, w: S, h: SIDE, color: WHITE },
]

const WIDTH = frontX + SIDE

const MIRROR: Partial<Record<PieceId, PieceId>> = { DL: 'DR', FL: 'FR', BL: 'BR', DLF: 'DRF', DLB: 'DRB' }
const CELLS_OF: Record<BlockId, Cell[]> = {
  fb: CELLS,
  sb: CELLS.map((c) => ({
    ...c,
    piece: c.piece === 'center' ? c.piece : (MIRROR[c.piece] as PieceId),
    x: WIDTH - c.x - c.w,
    color: c.color === RED ? 'var(--color-st-orange)' : c.color,
  })),
}
const HEIGHT = underY + SIDE

export interface BlockMapProps {
  block?: BlockId
  features: BlockFeatures | null
  /** Draw only these pieces in colour (lesson diagrams). */
  only?: readonly PieceId[]
  /** Piece to ring, e.g. the one the pointer is on in a list. */
  highlight?: PieceId | null
  onPick?: (id: PieceId) => void
  width?: number
  label?: string
}

export function BlockMap({ block = 'fb', features, only, highlight, onPick, width = 190, label }: BlockMapProps) {
  const joined = new Set<PieceId>(features ? joinedGroups(features).flat() : [])
  const stateOf = (id: PieceId | 'center'): PieceState => {
    if (only) return id !== 'center' && only.includes(id) ? 'home' : id === 'center' ? 'home' : 'loose'
    if (!features) return 'loose'
    if (id === 'center') return features.centerHome ? 'home' : 'loose'
    if (features.solved[id]) return 'home'
    return joined.has(id) ? 'joined' : 'loose'
  }
  const pad = 5
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${WIDTH + 2 * pad} ${HEIGHT + 2 * pad}`}
      width={width}
      role="img"
      aria-label={label ?? describe(features, block)}
      className="block shrink-0"
    >
      {CELLS_OF[block].map((c, i) => {
        const state = stateOf(c.piece)
        const lit = c.piece !== 'center' && highlight === c.piece
        const fill = state === 'home' ? c.color : state === 'joined' ? '#fff' : 'var(--color-masked)'
        const stroke = state === 'joined' ? c.color : 'rgb(20 26 38 / 0.45)'
        return (
          <rect
            key={i}
            x={c.x}
            y={c.y}
            width={c.w}
            height={c.h}
            rx={4}
            fill={fill}
            stroke={lit ? 'var(--color-ink)' : stroke === WHITE ? 'var(--color-ink-3)' : stroke}
            strokeWidth={lit ? 3 : state === 'joined' ? 3.5 : 1.2}
            strokeDasharray={state === 'joined' && c.color === WHITE ? '3 2.5' : undefined}
            onClick={onPick && c.piece !== 'center' ? () => onPick(c.piece as PieceId) : undefined}
            style={onPick && c.piece !== 'center' ? { cursor: 'pointer' } : undefined}
          />
        )
      })}
    </svg>
  )
}

function describe(f: BlockFeatures | null, block: BlockId): string {
  const name = block === 'fb' ? 'First Block' : 'Second Block'
  if (!f) return `${name} diagram`
  if (f.done) return `${name}: all five pieces in place`
  return `${name}: ${f.solvedCount} of 5 pieces in place`
}

export function BlockMapLegend({ block = 'fb' }: { block?: BlockId }) {
  const color = block === 'fb' ? 'var(--color-st-red)' : 'var(--color-st-orange)'
  const item = (swatch: React.ReactNode, text: string) => (
    <span className="inline-flex items-center gap-1.5">
      {swatch}
      {text}
    </span>
  )
  return (
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-[0.78rem] text-ink-3">
      {item(<span className="inline-block size-3 rounded-[3px]" style={{ background: color }} />, 'in place')}
      {item(
        <span className="inline-block size-3 rounded-[3px] border-[2.5px] bg-white" style={{ borderColor: color }} />,
        'joined, but not in place',
      )}
      {item(<span className="inline-block size-3 rounded-[3px] bg-masked" />, 'not joined')}
    </p>
  )
}
