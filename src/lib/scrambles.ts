/**
 * The last scrambles of every trainer, kept in this browser. A refresh brings
 * the current one back, and older ones can be opened again.
 */

import { useMemo, useSyncExternalStore } from 'react'

export type TrainerId = 'fb' | 'sb' | 'cmll' | 'lse' | 'guided' | 'timer'

export interface SavedScramble {
  id: string
  scramble: string
  /** The settings it was made with, in the trainer's own short form. */
  kind: string
  /** When it was made. */
  at: string
  /** Extra fact a trainer needs to open it again, such as the corner case. */
  note?: string
  /** Help was used, so it does not count as solved alone. */
  helped?: boolean
  /** How the first try ended; absent while it is unsolved. */
  result?: string
}

export interface Shelf {
  /** Newest first. */
  list: readonly SavedScramble[]
  /** The one on the cube. */
  current: string | null
}

/** How many scrambles each trainer keeps; a new one pushes the oldest out. */
export const KEPT = 100
const EMPTY: Shelf = { list: [], current: null }

export const withNew = (shelf: Shelf, entry: SavedScramble): Shelf => ({
  list: [entry, ...shelf.list.filter((s) => s.id !== entry.id)].slice(0, KEPT),
  current: entry.id,
})

export const withChange = (shelf: Shelf, id: string, change: Partial<SavedScramble>): Shelf => ({
  ...shelf,
  list: shelf.list.map((s) => (s.id === id ? { ...s, ...change } : s)),
})

export function parseShelf(raw: string | null): Shelf {
  try {
    const value = JSON.parse(raw ?? 'null') as Shelf | null
    if (!value || !Array.isArray(value.list)) return EMPTY
    const list = value.list.filter((s) => typeof s?.id === 'string' && typeof s.scramble === 'string' && typeof s.kind === 'string')
    return { list, current: typeof value.current === 'string' ? value.current : null }
  } catch {
    return EMPTY
  }
}

/* ---------------- the browser side ---------------- */

const keyOf = (trainer: TrainerId) => `roux-trainer:scrambles:${trainer}`
const cache = new Map<TrainerId, Shelf>()
const listeners = new Set<() => void>()
const tell = () => listeners.forEach((l) => l())

function read(trainer: TrainerId): Shelf {
  let shelf = cache.get(trainer)
  if (!shelf) {
    let raw: string | null = null
    try {
      raw = localStorage.getItem(keyOf(trainer))
    } catch {
      // No storage in this browser: the list lasts until the page closes.
    }
    shelf = parseShelf(raw)
    cache.set(trainer, shelf)
  }
  return shelf
}

function write(trainer: TrainerId, change: (shelf: Shelf) => Shelf) {
  const next = change(read(trainer))
  cache.set(trainer, next)
  try {
    localStorage.setItem(keyOf(trainer), JSON.stringify(next))
  } catch {
    // Private browsing or a full disk: keep working without saving.
  }
  tell()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

if (typeof window !== 'undefined') {
  // Another tab saved something: read it again so neither tab overwrites the other.
  window.addEventListener('storage', (e) => {
    if (e.key !== null && !e.key.startsWith('roux-trainer:scrambles:')) return
    cache.clear()
    tell()
  })
}

export interface Scrambles {
  list: readonly SavedScramble[]
  current: string | null
  /** The scramble on the cube when the page was left, read without waiting for a render. */
  last: () => SavedScramble | undefined
  add: (scramble: readonly string[], kind: string, note?: string) => SavedScramble
  select: (id: string) => void
  change: (id: string, change: Partial<SavedScramble>) => void
}

export function useScrambles(trainer: TrainerId): Scrambles {
  const saved = () => read(trainer)
  const shelf = useSyncExternalStore(subscribe, saved, saved)
  const actions = useMemo(
    () => ({
      last: () => {
        const { list, current } = read(trainer)
        return list.find((s) => s.id === current)
      },
      add: (scramble: readonly string[], kind: string, note?: string) => {
        const entry: SavedScramble = {
          id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
          scramble: scramble.join(' '),
          kind,
          at: new Date().toISOString(),
          ...(note === undefined ? {} : { note }),
        }
        write(trainer, (s) => withNew(s, entry))
        return entry
      },
      select: (id: string) => write(trainer, (s) => ({ ...s, current: id })),
      change: (id: string, change: Partial<SavedScramble>) => write(trainer, (s) => withChange(s, id, change)),
    }),
    [trainer],
  )
  return useMemo(() => ({ ...shelf, ...actions }), [shelf, actions])
}
