import { useCallback, useMemo, useState } from 'react'
import type { BlockId, BlockState } from '../cube/block'
import { explain, type GuideStep, type GuideTurn } from '../cube/insight'
import { positionAfter } from '../cube/arrows'
import type { MoveStr } from '../cube/moves'
import type { Puzzle } from '../cube/puzzle'
import type { RatedStart } from '../cube/starts'
import { follow, pathMarks, until, type Path } from './follow'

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
  /** The other half of a turn such as R2, when the reader has made one half of it. */
  half: MoveStr | null
  /** All turns from the scramble up to a point in the solution. */
  until: (made: number) => MoveStr[]
  stop: () => void
}

export interface Route extends Path {
  start: BlockState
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
  const marks = useMemo(() => (route ? pathMarks(route) : []), [route])

  if (!route || !state || steps.length === 0) return { guide: null, begin, stop }
  const { made, half } = follow(route, marks, moves)
  const step = made === null ? 0 : steps.filter((s) => s.at + s.turns.length <= made).length
  const current = steps[step]
  const turn = made !== null && current ? current.turns[made - current.at] : null
  return {
    guide: {
      starts: route.starts ?? [],
      follows: route.follows ?? false,
      choosing: choosing && made === 0,
      choose: setChoosing,
      steps,
      made,
      step,
      next:
        turn && half
          ? { ...turn, move: half, arrows: turn.arrows.map((a) => ({ from: positionAfter(a.from, half), move: half })) }
          : turn,
      half,
      until: (n) => until(route, n),
      stop,
    },
    begin,
    stop,
  }
}
