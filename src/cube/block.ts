/**
 * Block model: the First Block (red, left) and the Second Block (orange,
 * right), which mirror each other.
 *
 * The cube is held with yellow on top, white on the bottom, green in front
 * and red on the left. cubing.js draws a solved cube white-top/green-front,
 * so every position starts with the rotation in HOLD ("z2") and everything
 * after it is written in the solver's own frame: L is the red side.
 *
 * Each block is a 1x2x3 on the bottom of its side: three edges and two
 * corners around that side's centre. One block at a time is tracked, as the
 * codes of those five pieces.
 *
 * A piece is stored as one "code": position * orientations + orientation.
 * Edges have 12 positions x 2 flips, corners 8 positions x 3 twists, so both
 * kinds happen to have exactly 24 codes.
 */

/** Rotation that turns the cubing.js default cube into the way we hold it. */
export const HOLD = 'z2'

export const EDGE_POSITIONS = ['UF', 'UR', 'UB', 'UL', 'DF', 'DR', 'DB', 'DL', 'FR', 'FL', 'BR', 'BL'] as const
export const CORNER_POSITIONS = ['UFR', 'URB', 'UBL', 'ULF', 'DRF', 'DFL', 'DLB', 'DBR'] as const
export const CENTER_POSITIONS = ['U', 'L', 'F', 'R', 'B', 'D'] as const

export type Face = 'U' | 'L' | 'F' | 'R' | 'B' | 'D'
export type StickerColor = 'white' | 'yellow' | 'green' | 'blue' | 'red' | 'orange'

/** Colour of each face of a cubing.js default (white top, green front) cube. */
const HOME_FACE_COLOR: Record<Face, StickerColor> = {
  U: 'white',
  D: 'yellow',
  F: 'green',
  B: 'blue',
  R: 'red',
  L: 'orange',
}

/** Raw orbit data as cubing.js stores it. */
export interface OrbitTransformation {
  permutation: number[]
  orientationDelta: number[]
}
export interface OrbitPattern {
  pieces: number[]
  orientation: number[]
}
export interface TransformationData {
  EDGES: OrbitTransformation
  CORNERS: OrbitTransformation
  CENTERS: OrbitTransformation
}

export type BlockId = 'fb' | 'sb'
export interface PatternData {
  EDGES: OrbitPattern
  CORNERS: OrbitPattern
  CENTERS: OrbitPattern
}

export type PieceKind = 'edge' | 'corner'
export type PieceId = 'DL' | 'FL' | 'BL' | 'DLF' | 'DLB' | 'DR' | 'FR' | 'BR' | 'DRF' | 'DRB'

export interface PieceDef {
  id: PieceId
  kind: PieceKind
  /** Index inside the edge or corner list of an BlockState. */
  slot: number
  /** Plain name used in the lessons. */
  name: string
  /** Where the piece belongs, in words. */
  home: string
  /** Position index it belongs in (solver frame). */
  homePosition: number
  /** cubing.js piece number of the piece that belongs there. */
  piece: number
  /** Sticker colours, in the order the home position name lists its faces. */
  colors: StickerColor[]
  /** Which of those stickers shows the block's own colour (red or orange). */
  sideFacelet: number
}

/** Fixed facts about the hold: which cubing.js pieces make up our block. */
function describeHold() {
  // Result of applying z2 to a solved cubing.js cube (see fb.test.ts, which
  // checks these against the library).
  const edgesAt = [4, 7, 6, 5, 0, 3, 2, 1, 9, 8, 11, 10]
  const cornersAt = [5, 6, 7, 4, 3, 0, 1, 2]
  const centersAt = [5, 3, 2, 1, 4, 0]
  return { edgesAt, cornersAt, centersAt }
}

export const HOLD_PATTERN = describeHold()

function colorsOf(homeName: string): StickerColor[] {
  return [...homeName].map((f) => HOME_FACE_COLOR[f as Face])
}

function pieceDef(
  id: PieceId,
  kind: PieceKind,
  slot: number,
  name: string,
  home: string,
): PieceDef {
  const positions: readonly string[] = kind === 'edge' ? EDGE_POSITIONS : CORNER_POSITIONS
  const homePosition = positions.findIndex((p) => [...p].sort().join('') === [...id].sort().join(''))
  const piece = kind === 'edge' ? HOLD_PATTERN.edgesAt[homePosition] : HOLD_PATTERN.cornersAt[homePosition]
  const colors = colorsOf(positions[piece])
  return { id, kind, slot, name, home, homePosition, piece, colors, sideFacelet: colors.findIndex((c) => c === 'red' || c === 'orange') }
}

export const FB_PIECES: PieceDef[] = [
  pieceDef('DL', 'edge', 0, 'white-red edge', 'bottom-left edge'),
  pieceDef('FL', 'edge', 1, 'green-red edge', 'front-left edge'),
  pieceDef('BL', 'edge', 2, 'blue-red edge', 'back-left edge'),
  pieceDef('DLF', 'corner', 0, 'white-red-green corner', 'front-bottom-left corner'),
  pieceDef('DLB', 'corner', 1, 'white-red-blue corner', 'back-bottom-left corner'),
]

export const SB_PIECES: PieceDef[] = [
  pieceDef('DR', 'edge', 0, 'white-orange edge', 'bottom-right edge'),
  pieceDef('FR', 'edge', 1, 'green-orange edge', 'front-right edge'),
  pieceDef('BR', 'edge', 2, 'blue-orange edge', 'back-right edge'),
  pieceDef('DRF', 'corner', 0, 'white-orange-green corner', 'front-bottom-right corner'),
  pieceDef('DRB', 'corner', 1, 'white-orange-blue corner', 'back-bottom-right corner'),
]

export const PIECE: Record<PieceId, PieceDef> = Object.fromEntries(
  [...FB_PIECES, ...SB_PIECES].map((p) => [p.id, p]),
) as Record<PieceId, PieceDef>

/** Codes of the five pieces of one block. */
export interface BlockState {
  /** Bottom, front, back */
  edges: [number, number, number]
  /** Front, back */
  corners: [number, number]
  /** False when a rotation has taken the block's centre off its side. */
  centerHome: boolean
}

function solvedState(pieces: PieceDef[]): BlockState {
  return {
    edges: pieces.filter((p) => p.kind === 'edge').map((p) => p.homePosition * 2) as BlockState['edges'],
    corners: pieces.filter((p) => p.kind === 'corner').map((p) => p.homePosition * 3) as BlockState['corners'],
    centerHome: true,
  }
}

export interface BlockDef {
  id: BlockId
  name: string
  /** Side of the cube the block is built on, and its colour. */
  side: 'L' | 'R'
  color: 'red' | 'orange'
  pieces: PieceDef[]
  solved: BlockState
}

export const FIRST_BLOCK: BlockDef = {
  id: 'fb',
  name: 'First Block',
  side: 'L',
  color: 'red',
  pieces: FB_PIECES,
  solved: solvedState(FB_PIECES),
}
export const SECOND_BLOCK: BlockDef = {
  id: 'sb',
  name: 'Second Block',
  side: 'R',
  color: 'orange',
  pieces: SB_PIECES,
  solved: solvedState(SB_PIECES),
}
export const BLOCKS: Record<BlockId, BlockDef> = { fb: FIRST_BLOCK, sb: SECOND_BLOCK }

export const SOLVED_FB = FIRST_BLOCK.solved

export function blockStateFromPattern(data: PatternData, block: BlockDef = FIRST_BLOCK): BlockState {
  const edgeDefs = block.pieces.filter((p) => p.kind === 'edge')
  const cornerDefs = block.pieces.filter((p) => p.kind === 'corner')
  const edges = edgeDefs.map((p) => {
    const pos = data.EDGES.pieces.indexOf(p.piece)
    return pos * 2 + data.EDGES.orientation[pos]
  }) as BlockState['edges']
  const corners = cornerDefs.map((p) => {
    const pos = data.CORNERS.pieces.indexOf(p.piece)
    return pos * 3 + data.CORNERS.orientation[pos]
  }) as BlockState['corners']
  const center = CENTER_POSITIONS.indexOf(block.side)
  const centerHome = data.CENTERS.pieces[center] === HOLD_PATTERN.centersAt[center]
  return { edges, corners, centerHome }
}

/* ------------------------------------------------------------------ */
/* Moving single pieces                                                */
/* ------------------------------------------------------------------ */

/** For one move: where each of the 24 codes of an edge / corner ends up. */
export interface CodeMove {
  edge: Uint8Array
  corner: Uint8Array
  /** Where the centre on each of the six faces ends up. */
  center: Uint8Array
}

function codeTable(orbit: OrbitTransformation, orientations: number): Uint8Array {
  const n = orbit.permutation.length
  const table = new Uint8Array(n * orientations)
  for (let to = 0; to < n; to++) {
    const from = orbit.permutation[to]
    for (let o = 0; o < orientations; o++) {
      table[from * orientations + o] = to * orientations + ((o + orbit.orientationDelta[to]) % orientations)
    }
  }
  return table
}

export function codeMoveFrom(t: TransformationData): CodeMove {
  return {
    edge: codeTable(t.EDGES, 2),
    corner: codeTable(t.CORNERS, 3),
    center: codeTable({ permutation: t.CENTERS.permutation, orientationDelta: t.CENTERS.permutation.map(() => 0) }, 1),
  }
}

/** Moves the five pieces. The centre flag is carried over untouched. */
export function applyCodeMove(state: BlockState, move: CodeMove): BlockState {
  return {
    edges: state.edges.map((c) => move.edge[c]) as BlockState['edges'],
    corners: state.corners.map((c) => move.corner[c]) as BlockState['corners'],
    centerHome: state.centerHome,
  }
}

/* ------------------------------------------------------------------ */
/* Solver coordinate                                                   */
/* ------------------------------------------------------------------ */

export const EDGE_COORDS = 24 * 24 * 24
export const CORNER_COORDS = 24 * 24
export const BLOCK_COORDS = EDGE_COORDS * CORNER_COORDS

export function edgeCoord(s: BlockState): number {
  return s.edges[0] + 24 * s.edges[1] + 576 * s.edges[2]
}
export function cornerCoord(s: BlockState): number {
  return s.corners[0] + 24 * s.corners[1]
}
export function blockCoord(s: BlockState): number {
  return edgeCoord(s) * CORNER_COORDS + cornerCoord(s)
}
export function blockStateFromCoord(coord: number): BlockState {
  const c = coord % CORNER_COORDS
  const e = (coord - c) / CORNER_COORDS
  return {
    edges: [e % 24, Math.floor(e / 24) % 24, Math.floor(e / 576)],
    corners: [c % 24, Math.floor(c / 24)],
    centerHome: true,
  }
}

export const SOLVED_COORD = blockCoord(SOLVED_FB)

/* ------------------------------------------------------------------ */
/* Where is a piece, in words                                          */
/* ------------------------------------------------------------------ */

export interface PieceLocation {
  def: PieceDef
  /** Position name in the solver frame, e.g. "UF" or "DRF". */
  position: string
  /** Face the sticker with the block's own colour is on. */
  sideFace: Face
  /** Face each sticker is on, in the same order as def.colors. */
  faces: Face[]
  solved: boolean
}

export function locatePiece(state: BlockState, def: PieceDef): PieceLocation {
  const n = def.kind === 'edge' ? 2 : 3
  const code = def.kind === 'edge' ? state.edges[def.slot] : state.corners[def.slot]
  const pos = Math.floor(code / n)
  const ori = code % n
  const position = def.kind === 'edge' ? EDGE_POSITIONS[pos] : CORNER_POSITIONS[pos]
  // cubing.js convention: the sticker at position-facelet j is piece-facelet
  // (j + ori), so piece-facelet k sits at position-facelet (k - ori).
  const faces = def.colors.map((_, k) => position[(((k - ori) % n) + n) % n] as Face)
  return {
    def,
    position,
    sideFace: faces[def.sideFacelet],
    faces,
    solved: state.centerHome && pos === def.homePosition && ori === 0,
  }
}

export const FACE_WORD: Record<Face, string> = {
  U: 'top',
  D: 'bottom',
  F: 'front',
  B: 'back',
  L: 'left',
  R: 'right',
}

/** "red facing up": the way a sticker looks. */
export const FACING: Record<Face, string> = { ...FACE_WORD, U: 'up', D: 'down' }

/** "top-front edge", "bottom-right-back corner"... */
export function positionWords(position: string): string {
  const order: Face[] = ['U', 'D', 'F', 'B', 'L', 'R']
  const faces = [...position].sort((a, b) => order.indexOf(a as Face) - order.indexOf(b as Face)) as Face[]
  return faces.map((f) => FACE_WORD[f]).join('-')
}
