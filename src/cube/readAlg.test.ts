import { describe, expect, it } from 'vitest'
import { readAlg } from './readAlg'

describe('reading typed moves', () => {
  it('reads the ways people write them', () => {
    expect(readAlg("x y2 // inspection\nr U R' // block\n(M2' U2)")).toEqual({
      moves: ['x', 'y2', 'r', 'U', "R'", 'M2', 'U2'],
      problem: null,
    })
    expect(readAlg("Rw' Uw2 RUR'U'").moves).toEqual(["r'", 'u2', 'R', 'U', "R'", "U'"])
    expect(readAlg('R’ U2’').moves).toEqual(["R'", 'U2'])
    expect(readAlg('').moves).toEqual([])
  })
  it('names what it cannot read', () => {
    expect(readAlg('R U Q').problem).toBe('Q')
    expect(readAlg('hello').problem).toBe('hello')
  })
})
