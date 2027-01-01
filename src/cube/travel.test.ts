import { beforeAll, describe, expect, it } from 'vitest'
import { applyCodeMove, positionWords, type BlockState } from './block'
import { loadPuzzle, type Puzzle } from './puzzle'
import { pieceTravel, placeWords, travelWords } from './travel'

let puzzle: Puzzle
let start: BlockState
beforeAll(async () => {
  puzzle = await loadPuzzle()
  // Solved with R2 B M' F: the first two turns make the back square.
  start = puzzle.fbState("F2 U2 B2 F' M' B".split(' '))
})

const play = (s: BlockState, moves: readonly string[]) => moves.reduce((x, m) => applyCodeMove(x, puzzle.codeMove(m)), s)

describe('where the waiting pieces go', () => {
  it('follows a piece through the turns of a step', () => {
    const [edge, corner] = pieceTravel(puzzle, start, ['R2', 'B'], ['FL', 'DLF'])
    expect(edge.moved).toBe(true)
    expect(positionWords(edge.to.position)).toBe('bottom-back')
    expect(corner.moved).toBe(true)
    expect(positionWords(corner.from.position)).toBe('top-back-right')
    expect(positionWords(corner.to.position)).toBe('bottom-front-right')
  })

  it('says so when a piece is not moved', () => {
    const square = play(start, ['R2', 'B'])
    const [edge, corner] = pieceTravel(puzzle, square, ["M'"], ['FL', 'DLF'])
    expect(edge.moved).toBe(true)
    expect(corner.moved).toBe(false)
    expect(travelWords(corner, 'red')).toBe('stays at the bottom-front-right, red facing down')
  })

  it('counts a piece that comes back as not moved', () => {
    // R U R' takes the corner of the bottom-back-right away and brings it back.
    const away = puzzle.fbState("R D'".split(' '))
    const [corner] = pieceTravel(puzzle, away, ['R', 'U', "R'"], ['DLB'])
    expect(positionWords(corner.from.position)).toBe('bottom-back-right')
    expect(corner.moved).toBe(false)
  })

  it('gives no turns as no travel', () => {
    expect(pieceTravel(puzzle, start, [], ['FL', 'DLF']).every((t) => !t.moved)).toBe(true)
  })
})

describe('the words for a place', () => {
  it('names the spot and the way the block colour faces', () => {
    const [edge] = pieceTravel(puzzle, start, ['R2', 'B'], ['FL'])
    expect(placeWords(edge.to, 'red')).toBe('bottom-back, red facing back')
    expect(travelWords(edge, 'red')).toBe(`goes from the ${positionWords(edge.from.position)} to the bottom-back, red facing back`)
  })

  it('says when a piece reaches its place', () => {
    const last = play(start, ['R2', 'B', "M'"])
    const [edge, corner] = pieceTravel(puzzle, last, ['F'], ['FL', 'DLF'])
    expect(placeWords(edge.to, 'red')).toBe('in place')
    expect(travelWords(edge, 'red')).toBe('goes from the bottom-front to its place in the block')
    expect(travelWords(corner, 'red')).toBe('goes from the bottom-front-right to its place in the block')
  })
})
