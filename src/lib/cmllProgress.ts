import { useStored } from './storage'

export type CaseStatus = 'new' | 'learning' | 'known'
export const STATUS_LABEL: Record<CaseStatus, string> = { new: 'Not started', learning: 'Learning', known: 'Known' }

export interface CaseRecord {
  seen: number
  right: number
  /** Right answers in a row; a wrong one starts again at zero. */
  streak: number
  /** Recognition times of right answers, newest last, in milliseconds. */
  times: number[]
}

export const NO_RECORD: CaseRecord = { seen: 0, right: 0, streak: 0, times: [] }

/** Which cases are being learned. Shared by the case list and the trainer. */
export function useCaseStatus() {
  return useStored<Record<string, CaseStatus>>('cmll-status', {})
}

export function useCaseRecords() {
  return useStored<Record<string, CaseRecord>>('cmll-records', {})
}

export function addAnswer(r: CaseRecord | undefined, right: boolean, ms: number): CaseRecord {
  const was = r ?? NO_RECORD
  return {
    seen: was.seen + 1,
    right: was.right + (right ? 1 : 0),
    streak: right ? was.streak + 1 : 0,
    times: right ? [...was.times, ms].slice(-10) : was.times,
  }
}

/** Cases that are new or were missed come up more often than settled ones. */
export function caseWeight(r: CaseRecord | undefined): number {
  if (!r || r.seen === 0) return 3
  return r.streak === 0 ? 6 : Math.max(0.5, 3 / r.streak)
}

export function pickWeighted<T>(items: readonly T[], weight: (item: T) => number, random: () => number = Math.random): T {
  const total = items.reduce((n, x) => n + weight(x), 0)
  let left = random() * total
  for (const item of items) {
    left -= weight(item)
    if (left < 0) return item
  }
  return items[items.length - 1]
}
