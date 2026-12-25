export interface Solve {
  id: string
  date: string
  scramble: string
  /** Time on the clock, without any penalty. */
  ms: number
  /** Started after more than 15 seconds of inspection: two seconds are added. */
  late: boolean
  /** When each of the four steps ended, counted from the start. Empty if not timed. */
  splits: number[]
}

export const solveTime = (s: Solve) => s.ms + (s.late ? 2000 : 0)

export function clock(ms: number, digits = 2): string {
  const total = Math.floor(ms / 10) / 100
  const minutes = Math.floor(total / 60)
  const seconds = (total % 60).toFixed(digits)
  return minutes ? `${minutes}:${seconds.padStart(digits + 3, '0')}` : seconds
}

/** Average of the last n without the best and the worst; null until there are n. */
export function averageOf(times: readonly number[], n: number): number | null {
  if (times.length < n) return null
  const last = times.slice(-n).toSorted((a, b) => a - b).slice(1, -1)
  return last.reduce((a, b) => a + b, 0) / last.length
}

/** Mean end of each step over the last n solves that have splits. */
export function splitMeans(solves: readonly Solve[], n: number): { count: number; splits: number[] } | null {
  const last = solves.filter((s) => s.splits.length === 4).slice(-n)
  if (last.length === 0) return null
  return {
    count: last.length,
    splits: [0, 1, 2, 3].map((i) => last.reduce((sum, s) => sum + s.splits[i], 0) / last.length),
  }
}
