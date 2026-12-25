import { useEffect, useState } from 'react'
import { loadPuzzle, type Puzzle } from '../cube/puzzle'

/** The cube definition from cubing.js. Null for a moment while it loads. */
export function usePuzzle(): Puzzle | null {
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  useEffect(() => {
    let alive = true
    loadPuzzle().then((p) => {
      if (alive) setPuzzle(p)
    })
    return () => {
      alive = false
    }
  }, [])
  return puzzle
}
