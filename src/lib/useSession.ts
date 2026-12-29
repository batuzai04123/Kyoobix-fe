import { useCallback, useEffect, useMemo, useState } from 'react'
import { appendMove, countMoves, moveFamily } from '../cube/moves'
import { TRAINER_PACE, waitAfter } from './cubeSpeed'
import { KEY_TO_MOVE, isTypingTarget } from './keys'

/** A short breath before a sequence starts. */
const LEAD_IN_MS = 300

export interface Session {
  /** Every turn as made. */
  moves: string[]
  /** The same turns with repeats of one layer joined (R R is R2). */
  merged: string[]
  count: number
  playing: boolean
  /** Milliseconds per quarter turn when the last turn was played, not made by hand. */
  pace: number | undefined
  turn: (move: string) => void
  undo: () => void
  /** Back to the scramble. */
  restart: () => void
  /** Jump to another point. When it is only one turn away, `slowly` shows that turn as slowly as a played one. */
  goTo: (moves: readonly string[], slowly?: boolean) => void
  /** Stop a sequence after the turn on screen. */
  pause: () => void
  /** Turn a sequence on the cube, from here or from the scramble. */
  play: (sequence: readonly string[], from?: 'here' | 'start') => void
}

/**
 * The state of one attempt on the virtual cube: turns made with buttons or
 * keys, undo, start over, and playing a sequence. Space (or Enter) asks for
 * a new case.
 */
export function useSession({
  families,
  locked = false,
  onNew,
}: {
  /** Turns that are allowed; others are ignored. */
  families?: readonly string[]
  locked?: boolean
  onNew?: () => void
}): Session {
  const [moves, setMoves] = useState<string[]>([])
  const [queue, setQueue] = useState<string[]>([])
  const playing = queue.length > 0
  /** The last turn played from a sequence; null once the reader takes over. */
  const [played, setPlayed] = useState<string | null>(null)

  const turn = useCallback(
    (move: string) => {
      if (locked || playing) return
      if (families && !families.includes(moveFamily(move))) return
      setPlayed(null)
      setMoves((m) => [...m, move])
    },
    [locked, playing, families],
  )
  const undo = useCallback(() => {
    if (playing) return
    setPlayed(null)
    setMoves((m) => m.slice(0, -1))
  }, [playing])
  const restart = useCallback(() => {
    setQueue([])
    setPlayed(null)
    setMoves([])
  }, [])
  const goTo = useCallback((to: readonly string[], slowly = false) => {
    setQueue([])
    setPlayed(slowly ? (to[to.length - 1] ?? '') : null)
    setMoves([...to])
  }, [])
  const pause = useCallback(() => setQueue([]), [])
  const play = useCallback((sequence: readonly string[], from: 'here' | 'start' = 'here') => {
    if (from === 'start') setMoves([])
    setPlayed(null)
    setQueue([...sequence])
  }, [])

  useEffect(() => {
    if (queue.length === 0) return
    const id = window.setTimeout(() => {
      setPlayed(queue[0])
      setMoves((m) => [...m, queue[0]])
      setQueue((q) => q.slice(1))
    }, played === null ? LEAD_IN_MS : waitAfter(played, TRAINER_PACE))
    return () => window.clearTimeout(id)
  }, [queue, played])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || isTypingTarget(e.target)) return
      const onButton = e.target instanceof HTMLElement && e.target.tagName === 'BUTTON'
      if (e.key === ' ' || e.key === 'Enter') {
        if (onButton || !onNew) return
        e.preventDefault()
        // Clear first: old turns must never be judged against the new case.
        restart()
        onNew()
      } else if (e.key === 'Backspace') {
        e.preventDefault()
        undo()
      } else if (e.key === 'Escape') {
        restart()
      } else {
        const move = KEY_TO_MOVE[e.key.toLowerCase()]
        if (move) {
          e.preventDefault()
          turn(move)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onNew, undo, restart, turn])

  const merged = useMemo(() => moves.reduce<string[]>(appendMove, []), [moves])
  return { moves, merged, count: countMoves(merged), playing, pace: played === null ? undefined : TRAINER_PACE, turn, undo, restart, goTo, pause, play }
}
