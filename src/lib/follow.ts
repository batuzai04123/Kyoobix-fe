import { appendMove, moveAmount, moveFamily, type MoveStr } from '../cube/moves'

const merge = (moves: readonly MoveStr[]) => moves.reduce<MoveStr[]>(appendMove, []).join(' ')

/** Moves that somebody can follow on the cube. */
export interface Path {
  /** Turns made before the first of them. */
  from: readonly MoveStr[]
  solution: readonly MoveStr[]
}

export interface Followed {
  /** How many of the moves are made; null when the reader went another way. */
  made: number | null
  /** The other half of a turn such as R2, when the reader has made one half of it. */
  half: MoveStr | null
}

/** All turns from the scramble up to a point in the solution. */
export const until = (path: Path, made: number): MoveStr[] => [...path.from, ...path.solution.slice(0, made)]

/** What the turns look like after each move of the solution. */
export const pathMarks = (path: Path): string[] => Array.from({ length: path.solution.length + 1 }, (_, i) => merge(until(path, i)))

/** Where these turns are on the path. `marks` comes from pathMarks. */
export function follow(path: Path, marks: readonly string[], moves: readonly MoveStr[]): Followed {
  const here = merge(moves)
  const at = marks.indexOf(here)
  if (at >= 0) return { made: at, half: null }
  // R2 is often made as R and R. After the first one the reader is still on the way.
  for (const [made, turn] of path.solution.entries()) {
    if (moveAmount(turn) !== 2) continue
    for (const half of [moveFamily(turn), `${moveFamily(turn)}'`]) {
      if (merge([...until(path, made), half]) === here) return { made, half }
    }
  }
  return { made: null, half: null }
}
