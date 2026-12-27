import { useCallback, useMemo, useState } from 'react'
import type { BlockId, BlockState } from '../cube/block'
import { explain, type GuideStep, type GuideTurn } from '../cube/insight'
import { appendMove, type MoveStr } from '../cube/moves'
import type { Puzzle } from '../cube/puzzle'
import type { RatedStart } from '../cube/starts'

const merge = (moves: readonly MoveStr[]) => moves.reduce<MoveStr[]>(appendMove, []).join(' ')

export interface Guide {
  /** The pairs the block could begin with, the best first; empty when a listed solution is explained. */
  starts: readonly RatedStart[]
  /** The solution really begins with the first of them. */
  follows: boolean
  /** The reader is comparing the pairs; the solution is not shown. */
  choosing: boolean
  choose: (open: boolean) => void
  steps: GuideStep[]
  /** Turns of the solution made so far; null when the reader went another way. */
  made: number | null
  /** Step the reader is in; equal to steps.length when the block is done. */
  step: number
  next: GuideTurn | null
  /** All turns from the scramble up to a point in the solution. */
  until: (made: number) => MoveStr[]
  stop: () => void
}

export interface Route {
  solution: readonly MoveStr[]
  start: BlockState
  /** Turns made before the solution begins. */
  from: readonly MoveStr[]
  starts?: readonly RatedStart[]
  follows?: boolean
  /** Open with the pairs, and keep the solution hidden for now. */
  choosing?: boolean
}

/** Follows a solution while its turns are made, by the reader or by the app. */
export function useGuide({
  puzzle,
  block,
  state,
  moves,
}: {
  puzzle: Puzzle | null
  block: BlockId
  /** The position now, with `moves` made. */
  state: BlockState | null
  moves: readonly MoveStr[]
}): { guide: Guide | null; begin: (route: Route) => void; stop: () => void } {
  const [route, setRoute] = useState<Route | null>(null)
  const [choosing, setChoosing] = useState(false)

  const begin = useCallback((next: Route) => {
    setRoute(next)
    setChoosing(next.choosing ?? false)
  }, [])
  const stop = useCallback(() => setRoute(null), [])

  const steps = useMemo(() => (puzzle && route ? explain(puzzle, route.start, route.solution, block) : []), [puzzle, route, block])
  /** What the reader's turns look like after each turn of the solution. */
  const marks = useMemo(
    () => (route ? Array.from({ length: route.solution.length + 1 }, (_, i) => merge([...route.from, ...route.solution.slice(0, i)])) : []),
    [route],
  )

  if (!route || !state || steps.length === 0) return { guide: null, begin, stop }
  const at = marks.indexOf(merge(moves))
  const made = at < 0 ? null : at
  const step = made === null ? 0 : steps.filter((s) => s.at + s.turns.length <= made).length
  const current = steps[step]
  return {
    guide: {
      starts: route.starts ?? [],
      follows: route.follows ?? false,
      choosing: choosing && made === 0,
      choose: setChoosing,
      steps,
      made,
      step,
      next: made !== null && current ? current.turns[made - current.at] : null,
      until: (n) => [...route.from, ...route.solution.slice(0, n)],
      stop,
    },
    begin,
    stop,
  }
}
