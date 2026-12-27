import { useCallback, useMemo, useState } from 'react'
import type { BlockId, BlockState } from '../cube/block'
import { explain, type GuideStep, type GuideTurn } from '../cube/insight'
import { positionAfter } from '../cube/arrows'
import { appendMove, moveAmount, moveFamily, type MoveStr } from '../cube/moves'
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
  /** The other half of a turn such as R2, when the reader has made one half of it. */
  half: MoveStr | null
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

/** R2 is often made as R and R. After the first one the reader is still on the way. */
function halfTurn(route: Route, here: string): { at: number; move: MoveStr } | null {
  for (const [at, turn] of route.solution.entries()) {
    if (moveAmount(turn) !== 2) continue
    for (const move of [moveFamily(turn), `${moveFamily(turn)}'`]) {
      if (merge([...route.from, ...route.solution.slice(0, at), move]) === here) return { at, move }
    }
  }
  return null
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
  const here = merge(moves)
  const at = marks.indexOf(here)
  const halfDone = at < 0 ? halfTurn(route, here) : null
  const made = halfDone ? halfDone.at : at < 0 ? null : at
  const step = made === null ? 0 : steps.filter((s) => s.at + s.turns.length <= made).length
  const current = steps[step]
  const half = halfDone?.move ?? null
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
      until: (n) => [...route.from, ...route.solution.slice(0, n)],
      stop,
    },
    begin,
    stop,
  }
}
