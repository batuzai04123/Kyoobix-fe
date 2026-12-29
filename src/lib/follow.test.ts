import { describe, expect, it } from 'vitest'
import { parseAlg } from '../cube/moves'
import { follow, pathMarks, until } from './follow'

const path = { from: parseAlg("R U"), solution: parseAlg("M' U2 M") }
const at = (moves: string) => follow(path, pathMarks(path), parseAlg(moves))

describe('following a list of moves', () => {
  it('knows how many are made', () => {
    expect([0, 1, 2, 3].map((n) => follow(path, pathMarks(path), until(path, n)).made)).toEqual([0, 1, 2, 3])
  })
  it('accepts a half turn made as two quarter turns, in both directions', () => {
    expect(at("R U M' U")).toEqual({ made: 1, half: 'U' })
    expect(at("R U M' U'")).toEqual({ made: 1, half: "U'" })
    expect(at("R U M' U U")).toEqual({ made: 2, half: null })
  })
  it('accepts a turn that was made and taken back', () => {
    expect(at("R U M' F F'").made).toBe(1)
  })
  it('notices when the reader goes another way', () => {
    expect(at("R U M' F")).toEqual({ made: null, half: null })
    expect(at('R')).toEqual({ made: null, half: null })
  })
})
