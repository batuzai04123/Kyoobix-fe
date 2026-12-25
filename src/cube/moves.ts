/**
 * Move-string helpers. A move is written in standard notation: a family
 * letter (R, U, M, r, x, ...) followed by an optional suffix (', 2, 2').
 */

export type MoveStr = string

export function parseAlg(alg: string): MoveStr[] {
  return alg
    .replace(/[()]/g, ' ')
    .split(/\s+/)
    .map((m) => m.trim())
    .filter(Boolean)
}

export function joinAlg(moves: readonly MoveStr[]): string {
  return moves.join(' ')
}

export function moveFamily(move: MoveStr): string {
  return move.replace(/[2']+$/, '')
}

/** Quarter turns clockwise: 1, 2 or 3 (3 is the prime). */
export function moveAmount(move: MoveStr): 1 | 2 | 3 {
  if (move.includes('2')) return 2
  return move.endsWith("'") ? 3 : 1
}

export function makeMove(family: string, amount: number): MoveStr | null {
  const a = ((amount % 4) + 4) % 4
  if (a === 0) return null
  return family + (a === 1 ? '' : a === 2 ? '2' : "'")
}

export function invertMove(move: MoveStr): MoveStr {
  return makeMove(moveFamily(move), 4 - moveAmount(move)) as MoveStr
}

export function invertAlg(moves: readonly MoveStr[]): MoveStr[] {
  return [...moves].reverse().map(invertMove)
}

/**
 * Append a move, merging it with the previous one when both turn the same
 * layer (R then R becomes R2, R then R' disappears).
 */
export function appendMove(moves: readonly MoveStr[], move: MoveStr): MoveStr[] {
  const last = moves[moves.length - 1]
  if (last && moveFamily(last) === moveFamily(move)) {
    const merged = makeMove(moveFamily(move), moveAmount(last) + moveAmount(move))
    const rest = moves.slice(0, -1)
    return merged ? [...rest, merged] : rest
  }
  return [...moves, move]
}

/** Whole-cube rotations do not count as moves. */
export function isRotation(move: MoveStr): boolean {
  return /^[xyz]/.test(move)
}

/** Slice turn metric: every face, slice or wide turn counts as one move. */
export function countMoves(moves: readonly MoveStr[]): number {
  return moves.filter((m) => !isRotation(m)).length
}
