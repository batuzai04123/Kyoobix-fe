/**
 * Sticker masks: which pieces keep their colours and which are greyed out.
 *
 * Pieces are named by where they belong on the cube as we hold it
 * (yellow top, green front, red left): one letter is a centre, two an edge,
 * three a corner. "DL" is the white-red edge, "DLF" the white-red-green
 * corner, "L" the red centre.
 */

import { CENTER_POSITIONS, CORNER_POSITIONS, EDGE_POSITIONS, HOLD_PATTERN } from './block'

export type StickerLook = 'regular' | 'dim' | 'ignored'

type Facelet = StickerLook | { mask: StickerLook; hintMask: 'invisible' }

export interface PieceMask {
  orbits: Record<string, { pieces: { facelets: Facelet[] }[] }>
}

const key = (name: string) => [...name].sort().join('')

function lookup(positions: readonly string[], at: number[]): Map<string, number> {
  return new Map(positions.map((p, i) => [key(p), at[i]]))
}

const EDGE_PIECE = lookup(EDGE_POSITIONS, HOLD_PATTERN.edgesAt)
const CORNER_PIECE = lookup(CORNER_POSITIONS, HOLD_PATTERN.cornersAt)
const CENTER_PIECE = lookup(CENTER_POSITIONS, HOLD_PATTERN.centersAt)

export const FB_NAMES = ['L', 'DL', 'FL', 'BL', 'DLF', 'DLB']
export const SB_NAMES = ['R', 'DR', 'FR', 'BR', 'DRF', 'DRB']
export const CMLL_NAMES = ['UFR', 'URB', 'UBL', 'ULF']
export const LSE_NAMES = ['UF', 'UR', 'UB', 'UL', 'DF', 'DB', 'U', 'F', 'D', 'B']
export const ALL_CENTERS = ['U', 'D', 'F', 'B', 'L', 'R']

export interface MaskSpec {
  /** Pieces shown in full colour. */
  bright?: readonly string[]
  /** Pieces shown in darkened colour. */
  dim?: readonly string[]
  /** Look of every piece not listed. */
  rest: StickerLook
}

export function buildMask(spec: MaskSpec): PieceMask {
  const looks = {
    EDGES: new Array<StickerLook>(12).fill(spec.rest),
    CORNERS: new Array<StickerLook>(8).fill(spec.rest),
    CENTERS: new Array<StickerLook>(6).fill(spec.rest),
  }
  const paint = (names: readonly string[] | undefined, look: StickerLook) => {
    for (const name of names ?? []) {
      const k = key(name)
      if (name.length === 1) looks.CENTERS[CENTER_PIECE.get(k) as number] = look
      else if (name.length === 2) looks.EDGES[EDGE_PIECE.get(k) as number] = look
      else looks.CORNERS[CORNER_PIECE.get(k) as number] = look
    }
  }
  paint(spec.dim, 'dim')
  paint(spec.bright, 'regular')
  // Greyed-out pieces get no floating "hint" sticker behind the cube, so the
  // only stickers floating there are ones that matter.
  const facelet = (look: StickerLook): Facelet =>
    look === 'ignored' ? { mask: 'ignored', hintMask: 'invisible' } : look
  const orbit = (list: StickerLook[]) => ({
    pieces: list.map((look) => ({ facelets: new Array<Facelet>(5).fill(facelet(look)) })),
  })
  return { orbits: { EDGES: orbit(looks.EDGES), CORNERS: orbit(looks.CORNERS), CENTERS: orbit(looks.CENTERS) } }
}

/** Only the yellow side of the top corners: for seeing how they are twisted. */
function twistMask(bright: readonly string[] = []): PieceMask {
  const mask = buildMask({ bright, dim: [...FB_NAMES, ...SB_NAMES, 'U'], rest: 'ignored' })
  for (const name of CMLL_NAMES) {
    // The first sticker of a corner is its yellow or white one.
    const piece = mask.orbits.CORNERS.pieces[CORNER_PIECE.get(key(name)) as number]
    piece.facelets = piece.facelets.map((f, i) => (i === 0 ? 'regular' : f))
  }
  return mask
}
export const TWIST_MASK = twistMask()
/** The same while the last pair is still to do. The pair keeps its colours. */
export const LAST_PAIR_MASKS = { front: twistMask(['FR', 'DRF']), back: twistMask(['BR', 'DRB']) }

export type MaskMode = 'block' | 'dim' | 'full'

export const MASK_LABEL: Record<MaskMode, string> = {
  block: 'Block only',
  dim: 'Others dimmed',
  full: 'All colours',
}

/** What stays coloured during each step of a solve; earlier steps are dimmed. */
export const STEP_MASKS = {
  sb: buildMask({ bright: SB_NAMES, dim: [...FB_NAMES, 'U', 'D', 'F', 'B'], rest: 'ignored' }),
  cmll: buildMask({ bright: CMLL_NAMES, dim: [...FB_NAMES, ...SB_NAMES, 'U', 'D', 'F', 'B'], rest: 'ignored' }),
  lse: buildMask({ bright: LSE_NAMES, dim: [...FB_NAMES, ...SB_NAMES, ...CMLL_NAMES], rest: 'ignored' }),
  full: buildMask({ rest: 'regular' }),
}

/** The three ways the trainer can show the cube while working on a block. */
export function blockMask(block: 'fb' | 'sb', mode: MaskMode, focus?: readonly string[]): PieceMask {
  if (block === 'fb') return fbMask(mode, focus)
  if (focus) return buildMask({ bright: focus, dim: SB_NAMES, rest: 'ignored' })
  if (mode === 'full') return STEP_MASKS.full
  if (mode === 'dim') return buildMask({ bright: SB_NAMES, rest: 'dim' })
  return STEP_MASKS.sb
}

export function fbMask(mode: MaskMode, focus?: readonly string[]): PieceMask {
  if (focus) {
    return buildMask({ bright: focus, dim: FB_NAMES, rest: 'ignored' })
  }
  if (mode === 'full') return buildMask({ rest: 'regular' })
  if (mode === 'dim') return buildMask({ bright: FB_NAMES, rest: 'dim' })
  return buildMask({ bright: FB_NAMES, dim: ALL_CENTERS.filter((c) => c !== 'L'), rest: 'ignored' })
}

/**
 * The cube while the First Block is turned from memory. Its five pieces are
 * grey like everything else. The red centre stays, because it shows how the
 * cube is held. With `next`, the Second Block keeps its colours: in a real
 * solve the eyes look for those pieces while the hands turn.
 */
export function memoryMask(next: boolean): PieceMask {
  return buildMask({ bright: next ? ['L', ...SB_NAMES] : ['L'], dim: ALL_CENTERS, rest: 'ignored' })
}
