import { describe, expect, it } from 'vitest'
import { DEFAULTS, kindLabel, kindOf, settingsOf, type Settings } from './kinds'

const set = (change: Partial<Settings>): Settings => ({ ...DEFAULTS, ...change })

describe('the kind that is saved with a scramble', () => {
  it('holds the level and the scramble type', () => {
    expect(kindOf(set({ level: 5, scramble: 'full' }), false)).toBe('5/full')
    expect(kindOf(set({ level: 'real' }), false)).toBe('real/short')
  })

  it('marks a case that is turned from memory', () => {
    expect(kindOf(set({ level: 5 }), false, true)).toBe('5/short/memory')
  })

  it('is the same for the block with the next edge, whatever the level', () => {
    expect(kindOf(set({ level: 5 }), true)).toBe('plus')
    expect(kindOf(set({ level: 'real', scramble: 'full' }), true)).toBe('plus')
  })

  it('gives back the settings it was made from', () => {
    const cases: Partial<Settings>[] = [
      { level: 1 },
      { level: 7, scramble: 'full' },
      { level: 'real', scramble: 'full' },
      { level: 'prepare' },
      { level: 'frontPair' },
      { level: 'backPair' },
    ]
    for (const change of cases) {
      const s = set(change)
      for (const memory of [false, true]) {
        expect(settingsOf(kindOf(s, false, memory))).toEqual({
          goal: 'block',
          level: s.level,
          scramble: s.scramble,
          shown: memory ? 'nothing' : 'block',
        })
      }
    }
    expect(settingsOf('plus')).toEqual({ goal: 'plus' })
  })

  it('reads a kind that was saved before there were blocks from memory', () => {
    expect(settingsOf('3/short')).toEqual({ goal: 'block', level: 3, scramble: 'short', shown: 'block' })
  })

  it('has a label in words', () => {
    expect(kindLabel('1/short')).toBe('1 move')
    expect(kindLabel('4/full')).toBe('4 moves, whole cube')
    expect(kindLabel('real/short')).toBe('like a real scramble')
    expect(kindLabel('prepare/short')).toBe('prepare the last pair')
    expect(kindLabel('frontPair/short')).toBe('last pair, front')
    expect(kindLabel('backPair/full')).toBe('last pair, back, whole cube')
    expect(kindLabel('plus')).toBe('block and next edge')
    expect(kindLabel('6/short/memory')).toBe('6 moves, from memory')
    expect(kindLabel('real/full/memory')).toBe('like a real scramble, whole cube, from memory')
  })
})
