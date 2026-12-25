import { describe, expect, it } from 'vitest'
import { averageOf, clock, solveTime, splitMeans, type Solve } from './solveStats'

const solve = (ms: number, splits: number[] = [], late = false): Solve => ({ id: '', date: '', scramble: '', ms, late, splits })

describe('solve times', () => {
  it('writes times the usual way', () => {
    expect(clock(9876)).toBe('9.87')
    expect(clock(65430)).toBe('1:05.43')
    expect(clock(59999)).toBe('59.99')
    expect(clock(12340, 1)).toBe('12.3')
  })
  it('averages without the best and worst, over the last ones only', () => {
    expect(averageOf([1, 2, 3, 4], 5)).toBeNull()
    expect(averageOf([99, 5, 1, 2, 3, 100], 5)).toBeCloseTo(10 / 3)
  })
  it('adds two seconds for a late start, and ignores solves without splits', () => {
    expect(solveTime(solve(10000, [], true))).toBe(12000)
    expect(splitMeans([solve(1)], 12)).toBeNull()
    expect(splitMeans([solve(4, [1, 2, 3, 4]), solve(9), solve(8, [3, 4, 5, 8])], 12)).toEqual({ count: 2, splits: [2, 3, 4, 6] })
  })
})
