/**
 * Reading a block position the way a person does: which pieces are
 * home, which ones are already stuck together (pairs, squares, the line),
 * and what changed after a move.
 *
 * The trick: every piece position+orientation corresponds to exactly one of
 * the 24 ways of turning the whole cube. Call that the piece's "frame". Two
 * pieces are joined the way they are in the finished block exactly when
 * their frames are equal, and a piece is home when its frame is "no turn".
 */

import {
  FIRST_BLOCK,
  PIECE,
  type BlockDef,
  type BlockId,
  type CodeMove,
  type PieceId,
  type BlockState,
} from './block'

export interface Rotations {
  /** frame[pieceId][code] = index of the whole-cube turn that carries the piece from home to that code. */
  frame: Record<PieceId, Uint8Array>
  /** Frames that are turns around the left-right axis: the piece still hugs its block's centre. */
  aroundLeft: boolean[]
}

const compose = (a: CodeMove, b: CodeMove): CodeMove => ({
  edge: a.edge.map((c) => b.edge[c]),
  corner: a.corner.map((c) => b.corner[c]),
  center: a.center.map((c) => b.center[c]),
})

const sameRot = (a: CodeMove, b: CodeMove): boolean =>
  a.edge.every((v, i) => v === b.edge[i]) && a.corner.every((v, i) => v === b.corner[i])

const count = (n: number) => Uint8Array.from({ length: n }, (_, i) => i)
const IDENTITY: CodeMove = { edge: count(24), corner: count(24), center: count(6) }

/** The 24 ways to turn the whole cube, "no turn" first. */
export function allRotations(x: CodeMove, y: CodeMove): CodeMove[] {
  const rots: CodeMove[] = [IDENTITY]
  for (let i = 0; i < rots.length; i++) {
    for (const gen of [x, y]) {
      const next = compose(rots[i], gen)
      if (!rots.some((r) => sameRot(r, next))) rots.push(next)
    }
  }
  if (rots.length !== 24) throw new Error(`expected 24 cube rotations, found ${rots.length}`)
  return rots
}

export function buildRotations(x: CodeMove, y: CodeMove): Rotations {
  const rots = allRotations(x, y)
  const aroundLeft = rots.map(() => false)
  let r = IDENTITY
  for (let i = 0; i < 4; i++) {
    aroundLeft[rots.findIndex((c) => sameRot(c, r))] = true
    r = compose(r, x)
  }

  const frame = {} as Record<PieceId, Uint8Array>
  for (const p of Object.values(PIECE)) {
    const n = p.kind === 'edge' ? 2 : 3
    const home = p.homePosition * n
    const table = new Uint8Array(24).fill(255)
    rots.forEach((rot, i) => {
      table[p.kind === 'edge' ? rot.edge[home] : rot.corner[home]] = i
    })
    if (table.includes(255)) throw new Error('rotations do not cover every piece state')
    frame[p.id] = table
  }
  return { frame, aroundLeft }
}

/** A group of block pieces that belong next to each other. */
export interface ChunkDef {
  id: string
  name: string
  pieces: PieceId[]
  size: number
}

export const CHUNKS: ChunkDef[] = [
  { id: 'frontPair', name: 'front pair', pieces: ['DLF', 'FL'], size: 2 },
  { id: 'backPair', name: 'back pair', pieces: ['DLB', 'BL'], size: 2 },
  { id: 'frontBottom', name: 'front-bottom pair', pieces: ['DL', 'DLF'], size: 2 },
  { id: 'backBottom', name: 'back-bottom pair', pieces: ['DL', 'DLB'], size: 2 },
  { id: 'frontSquare', name: 'front square', pieces: ['DL', 'DLF', 'FL'], size: 3 },
  { id: 'backSquare', name: 'back square', pieces: ['DL', 'DLB', 'BL'], size: 3 },
  { id: 'line', name: 'bottom line', pieces: ['DLF', 'DL', 'DLB'], size: 3 },
  { id: 'block', name: 'whole block', pieces: ['DL', 'FL', 'BL', 'DLF', 'DLB'], size: 5 },
]

/** The same groups on the right-hand block: DL becomes DR and so on. */
const MIRROR: Partial<Record<PieceId, PieceId>> = { DL: 'DR', FL: 'FR', BL: 'BR', DLF: 'DRF', DLB: 'DRB' }
export const BLOCK_CHUNKS: Record<BlockId, ChunkDef[]> = {
  fb: CHUNKS,
  sb: CHUNKS.map((c) => ({ ...c, pieces: c.pieces.map((id) => MIRROR[id] as PieceId) })),
}

export type ChunkStatus = 'apart' | 'joined' | 'home'

export interface BlockFeatures {
  block: BlockDef
  solved: Record<PieceId, boolean>
  solvedCount: number
  frames: Record<PieceId, number>
  chunks: Record<string, ChunkStatus>
  /** Every piece joined and sitting against the block's centre, one side turn from done. */
  blockOnLeft: boolean
  done: boolean
  centerHome: boolean
}

export function readFeatures(state: BlockState, rot: Rotations, block: BlockDef = FIRST_BLOCK): BlockFeatures {
  const frames = {} as Record<PieceId, number>
  const solved = {} as Record<PieceId, boolean>
  for (const p of block.pieces) {
    const code = p.kind === 'edge' ? state.edges[p.slot] : state.corners[p.slot]
    frames[p.id] = rot.frame[p.id][code]
    solved[p.id] = state.centerHome && frames[p.id] === 0
  }
  const chunks: Record<string, ChunkStatus> = {}
  for (const c of BLOCK_CHUNKS[block.id]) {
    const f = frames[c.pieces[0]]
    const joined = c.pieces.every((id) => frames[id] === f)
    chunks[c.id] = !joined ? 'apart' : f === 0 && state.centerHome ? 'home' : 'joined'
  }
  const solvedCount = block.pieces.filter((p) => solved[p.id]).length
  return {
    block,
    solved,
    solvedCount,
    frames,
    chunks,
    blockOnLeft:
      state.centerHome && chunks.block !== 'apart' && rot.aroundLeft[frames[block.pieces[0].id]],
    done: solvedCount === block.pieces.length,
    centerHome: state.centerHome,
  }
}

/** Pieces that are joined to at least one neighbour, grouped. */
export function joinedGroups(f: BlockFeatures): PieceId[][] {
  const [bottom, front, back, frontCorner, backCorner] = f.block.pieces.map((p) => p.id)
  const adjacent: [PieceId, PieceId][] = [
    [bottom, frontCorner],
    [bottom, backCorner],
    [frontCorner, front],
    [backCorner, back],
  ]
  const parent = new Map<PieceId, PieceId>(f.block.pieces.map((p) => [p.id, p.id]))
  const find = (a: PieceId): PieceId => (parent.get(a) === a ? a : find(parent.get(a) as PieceId))
  for (const [a, b] of adjacent) {
    if (f.frames[a] === f.frames[b]) parent.set(find(a), find(b))
  }
  const groups = new Map<PieceId, PieceId[]>()
  for (const p of f.block.pieces) {
    const root = find(p.id)
    groups.set(root, [...(groups.get(root) ?? []), p.id])
  }
  return [...groups.values()].filter((g) => g.length > 1)
}

/**
 * What a move achieved, in plain words. Biggest news first; smaller facts
 * that are implied by a bigger one are left out.
 */
export function describeChange(before: BlockFeatures, after: BlockFeatures): string[] {
  const pieces = before.block.pieces
  if (after.done && !before.done) return [`${before.block.name} finished`]
  const notes: string[] = []
  const covered = new Set<PieceId>()
  const bySize = [...BLOCK_CHUNKS[before.block.id]].sort((a, b) => b.size - a.size)

  for (const c of bySize) {
    const was = before.chunks[c.id]
    const now = after.chunks[c.id]
    if (was === now || now === 'apart') continue
    if (c.pieces.every((id) => covered.has(id))) continue
    if (now === 'home') {
      notes.push(`${capitalize(c.name)} is in place`)
    } else if (was === 'apart') {
      notes.push(
        c.id === 'block'
          ? 'All five pieces are joined'
          : c.size === 2
            ? `Joins the ${pairWords(c)}`
            : `Makes the ${c.name}`,
      )
    } else {
      continue // was home, now only joined: reported as a loss below
    }
    c.pieces.forEach((id) => covered.add(id))
  }

  for (const p of pieces) {
    if (after.solved[p.id] && !before.solved[p.id] && !covered.has(p.id)) {
      notes.push(`Puts the ${p.name} in place`)
      covered.add(p.id)
    }
  }

  const lost = pieces.filter((p) => before.solved[p.id] && !after.solved[p.id])
  if (lost.length > 0 && notes.length === 0) {
    const stillJoined = bySize.find(
      (c) => before.chunks[c.id] === 'home' && after.chunks[c.id] === 'joined',
    )
    notes.push(
      stillJoined
        ? `Moves the ${stillJoined.name} out of the way. Its pieces stay joined`
        : `Moves the ${lost.map((p) => p.name).join(' and ')} out of the way`,
    )
  }
  for (const c of bySize) {
    if (before.chunks[c.id] !== 'apart' && after.chunks[c.id] === 'apart' && c.size === 2) {
      const bigger = bySize.some(
        (b) => b.size > 2 && b.pieces.includes(c.pieces[0]) && b.pieces.includes(c.pieces[1]) && after.chunks[b.id] !== 'apart',
      )
      if (!bigger && notes.length === 0) notes.push(`Separates the ${c.name}`)
    }
  }
  return notes
}

function pairWords(c: ChunkDef): string {
  return c.pieces.map((id) => PIECE[id].name).join(' and the ')
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
