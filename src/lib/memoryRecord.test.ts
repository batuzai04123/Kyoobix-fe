import { describe, expect, it } from 'vitest'
import { MEMORY_GOAL, MEMORY_WINDOW, recordTry, summarize, type MemoryRecord, type TryEnd } from './memoryRecord'

const after = (level: string, ends: TryEnd[], start: MemoryRecord = {}) => ends.reduce((r, end) => recordTry(r, level, end), start)
const solved = (extra = 0): TryEnd => ({ how: 'solved', extra })
const missed: TryEnd = { how: 'missed' }

describe('the record of blocks turned from memory', () => {
  it('keeps solved and missed tries in order, with the extra moves of the solved ones', () => {
    const record = after('5', [solved(0), missed, solved(2)])
    expect(record['5']).toEqual({ recent: [0, null, 2], solved: 2, missed: 1, aided: 0 })
  })

  it('counts a try with help, but leaves it out of the list', () => {
    const record = after('5', [solved(1), { how: 'helped' }])
    expect(record['5']).toEqual({ recent: [1], solved: 1, missed: 0, aided: 1 })
  })

  it('keeps every level apart', () => {
    const record = after('4', [missed], after('3', [solved()]))
    expect(record['3'].recent).toEqual([0])
    expect(record['4'].recent).toEqual([null])
  })

  it('does not change the record it was given', () => {
    const before = after('3', [solved()])
    recordTry(before, '3', missed)
    expect(before['3'].recent).toEqual([0])
  })

  it('keeps a limited number of tries, and all of them in the totals', () => {
    const record = after('3', Array.from({ length: 70 }, () => solved()))
    expect(record['3'].recent).toHaveLength(60)
    expect(record['3'].solved).toBe(70)
  })
})

describe('the summary of a level', () => {
  it('is empty for a level without tries', () => {
    expect(summarize(undefined)).toEqual({ tries: [], solved: 0, extra: null, reached: false })
  })

  it('looks only at the last tries', () => {
    const record = after('3', [...Array.from({ length: 5 }, () => missed), ...Array.from({ length: MEMORY_WINDOW }, () => solved(1))])
    const summary = summarize(record['3'])
    expect(summary.tries).toHaveLength(MEMORY_WINDOW)
    expect(summary.solved).toBe(MEMORY_WINDOW)
    expect(summary.extra).toBe(1)
  })

  it('takes the mean of the extra moves over the solved tries only', () => {
    expect(summarize(after('3', [solved(0), solved(3), missed])['3']).extra).toBe(1.5)
    expect(summarize(after('3', [missed])['3']).extra).toBeNull()
  })

  it('does not let a solution with fewer moves than the solver knows pull the mean down', () => {
    expect(summarize(after('3', [solved(-1), solved(1)])['3']).extra).toBe(0.5)
  })

  it('reaches the goal when enough of the last tries were solved', () => {
    const almost = after('3', [...Array.from({ length: MEMORY_GOAL - 1 }, () => solved()), missed, missed, missed])
    expect(summarize(almost['3']).reached).toBe(false)
    expect(summarize(recordTry(almost, '3', solved())['3']).reached).toBe(false)
    const enough = after('3', [missed, missed, ...Array.from({ length: MEMORY_GOAL }, () => solved())])
    expect(summarize(enough['3']).reached).toBe(true)
  })

  it('loses the goal again when newer tries go wrong', () => {
    const good = after('3', Array.from({ length: MEMORY_WINDOW }, () => solved()))
    expect(summarize(good['3']).reached).toBe(true)
    expect(summarize(after('3', [missed, missed, missed], good)['3']).reached).toBe(false)
  })
})
