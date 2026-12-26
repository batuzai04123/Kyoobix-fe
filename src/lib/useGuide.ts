import { useCallback, useMemo, useState } from 'react'
import type { BlockId, BlockState } from '../cube/block'
import { explain, type GuideStep, type GuideTurn } from '../cube/insight'
import { appendMove, type MoveStr } from '../cube/moves'
import type { Puzzle } from '../cube/puzzle'
import type { RatedStart } from '../cube/starts'

const merge = (moves: readonly MoveStr[]) => moves.reduce<MoveStr[]>(appendMove, []).join(' ')

/** 1: which pieces. 2: the idea, with an arrow. 3: the turns and why. */
export type Clue = 1 | 2 | 3

export interface Guide {
  /** The pairs the block could begin with, the best first; empty when a listed solution is explained. */
  starts: readonly RatedStart[]
  /** The reader is still choosing where to start. */
  choosing: boolean
  choose: (open: boolean) => void
  steps: GuideStep[]
  /** Turns of the solution made so far; null when the reader went another way. */
  made: number | null
  /** Step the reader is in; equal to steps.length when the block is done. */
  step: number
  /** The biggest clue opened in this step. */
  clue: Clue
  /** The clue being read. */
  shown: Clue
  show: (clue: Clue) => void
  next: GuideTurn | null
  more: () => void
  stop: () => void
}

const FIRST = { step: 0, clue: 1 as Clue, shown: 1 as Clue }

/**
 * Follows a solution while the reader makes its turns, and remembers how
 * many clues were opened for the step at hand. Every new step starts with
 * the smallest clue again.
 */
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
}): { guide: Guide | null; begin: (solution: readonly MoveStr[], start: BlockState, from: readonly MoveStr[], starts?: readonly RatedStart[]) => void; stop: () => void } {
  const [route, setRoute] = useState<{ solution: readonly MoveStr[]; start: BlockState; from: readonly MoveStr[]; starts: readonly RatedStart[] } | null>(null)
  const [choosing, setChoosing] = useState(false)
  const [opened, setOpened] = useState<{ step: number; clue: Clue; shown: Clue }>(FIRST)

  const begin = useCallback((solution: readonly MoveStr[], start: BlockState, from: readonly MoveStr[], starts: readonly RatedStart[] = []) => {
    setRoute({ solution, start, from, starts })
    setChoosing(starts.length > 0)
    setOpened(FIRST)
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
  const { clue, shown } = opened.step === step ? opened : FIRST
  const current = steps[step]
  return {
    guide: {
      starts: route.starts,
      choosing: choosing && made === 0,
      choose: setChoosing,
      steps,
      made,
      step,
      clue,
      shown,
      show: (c) => setOpened({ step, clue, shown: c }),
      next: made !== null && current ? current.turns[made - current.at] : null,
      more: () => {
        const c = Math.min(3, clue + 1) as Clue
        setOpened({ step, clue: c, shown: c })
      },
      stop,
    },
    begin,
    stop,
  }
}
