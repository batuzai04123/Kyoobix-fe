/**
 * The record of blocks that were turned from memory: planned first, then
 * turned with the pieces hidden. Only the first try of a case counts. A case
 * that went wrong could otherwise be repeated until it fits.
 */

export interface MemoryLevel {
  /** First tries without help, newest last: moves more than the shortest solution, or null when the block was not solved. */
  recent: (number | null)[]
  solved: number
  missed: number
  /** First tries that used help. They are counted, but say nothing about memory. */
  aided: number
}

/** One entry per level or drill. */
export type MemoryRecord = Record<string, MemoryLevel>

/** How a first try ended. */
export type TryEnd = { how: 'solved'; extra: number } | { how: 'missed' } | { how: 'helped' }

export const EMPTY_MEMORY: MemoryLevel = { recent: [], solved: 0, missed: 0, aided: 0 }

/** The goal: this many of the last tries solved. Chosen for this app as a sign that a level is known well enough. */
export const MEMORY_GOAL = 8
export const MEMORY_WINDOW = 10
const KEPT = 60

/** Add one first try to the record. */
export function recordTry(record: MemoryRecord, level: string, end: TryEnd): MemoryRecord {
  const l = record[level] ?? EMPTY_MEMORY
  if (end.how === 'helped') return { ...record, [level]: { ...l, aided: l.aided + 1 } }
  const solved = end.how === 'solved'
  return {
    ...record,
    [level]: {
      ...l,
      recent: [...l.recent, end.how === 'solved' ? end.extra : null].slice(-KEPT),
      solved: l.solved + (solved ? 1 : 0),
      missed: l.missed + (solved ? 0 : 1),
    },
  }
}

export interface MemorySummary {
  /** The last tries, newest last: the ones the other numbers are about. */
  tries: (number | null)[]
  solved: number
  /** Mean number of moves more than the shortest, over the solved ones; null when none was solved. */
  extra: number | null
  /** Enough of them were solved to go on to something harder. */
  reached: boolean
}

export function summarize(level: MemoryLevel = EMPTY_MEMORY): MemorySummary {
  const tries = level.recent.slice(-MEMORY_WINDOW)
  const solved = tries.filter((x) => x !== null)
  return {
    tries,
    solved: solved.length,
    extra: solved.length ? solved.reduce((sum, x) => sum + Math.max(0, x), 0) / solved.length : null,
    reached: solved.length >= MEMORY_GOAL,
  }
}

/* ---------------- one try ---------------- */

/** One try at a case: from the first turn until the cube is back at the scramble. */
export interface MemoryTry {
  /** A turn was made. */
  begun: boolean
  /** The pieces were in sight before the block was done. */
  seen: boolean
  /** It went into the record. */
  judged: boolean
  /** Help was used, before the first turn or after it. */
  helped: boolean
}

export const NEW_TRY: MemoryTry = { begun: false, seen: false, judged: false, helped: false }

/**
 * The try, after a look at the trainer as it is now. A played sequence or an
 * open guide shows the pieces. Back at the scramble a new try begins, and help
 * from the last one is forgotten. Gives the same object back when nothing changed.
 */
export function followTry(t: MemoryTry, now: { turned: boolean; playing: boolean; guided: boolean }): MemoryTry {
  // While a sequence is played from the scramble, there are no turns for a moment.
  if (!now.turned) return t.begun && !now.playing ? NEW_TRY : t
  const seen = t.seen || now.playing || now.guided
  return t.begun && seen === t.seen ? t : { ...t, begun: true, seen }
}
