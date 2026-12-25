import { useCallback, useEffect, useMemo, useState } from 'react'
import { appendMove, countMoves, moveFamily } from '../cube/moves'
import { KEY_TO_MOVE, isTypingTarget } from './keys'

const PLAY_MS = 470

export interface Session {
  /** Every turn as made. */
  moves: string[]
  /** The same turns with repeats of one layer joined (R R is R2). */
  merged: string[]
  count: number
  playing: boolean
  turn: (move: string) => void
  undo: () => void
  /** Back to the scramble. */
  restart: () => void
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

  const turn = useCallback(
    (move: string) => {
      if (locked || playing) return
      if (families && !families.includes(moveFamily(move))) return
      setMoves((m) => [...m, move])
    },
    [locked, playing, families],
  )
  const undo = useCallback(() => {
    if (!playing) setMoves((m) => m.slice(0, -1))
  }, [playing])
  const restart = useCallback(() => {
    setQueue([])
    setMoves([])
  }, [])
  const play = useCallback((sequence: readonly string[], from: 'here' | 'start' = 'here') => {
    if (from === 'start') setMoves([])
    setQueue([...sequence])
  }, [])

  useEffect(() => {
    if (queue.length === 0) return
    const id = window.setTimeout(() => {
      setMoves((m) => [...m, queue[0]])
      setQueue((q) => q.slice(1))
    }, PLAY_MS)
    return () => window.clearTimeout(id)
  }, [queue])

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
  return { moves, merged, count: countMoves(merged), playing, turn, undo, restart, play }
}
