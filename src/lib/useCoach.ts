import { useMemo } from 'react'
import type { CoachTools } from '../cube/coach'
import { useSolver } from '../solver/client'
import { useLse } from './useLse'
import { usePuzzle } from './usePuzzle'

/** Everything needed to solve and explain a whole cube, plus how far loading is. */
export function useCoach(): { tools: CoachTools | null; progress: number; error: string | null } {
  const puzzle = usePuzzle()
  const fb = useSolver('fb')
  const sb = useSolver('sb')
  const lse = useLse()
  const ready = fb.ready && sb.ready
  const tools = useMemo(
    () => (puzzle && lse && ready ? { puzzle, lse, fb: fb.solver, sb: sb.solver } : null),
    [puzzle, lse, ready, fb.solver, sb.solver],
  )
  return { tools, progress: (fb.progress + sb.progress) / 2, error: fb.error ?? sb.error }
}
