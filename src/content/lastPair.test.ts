import { beforeAll, describe, expect, it } from 'vitest'
import { topCorners } from '../cube/cmll'
import { parseAlg } from '../cube/moves'
import { loadPuzzle, type Puzzle } from '../cube/puzzle'
import { readProgress } from '../cube/whole'
import { recognise } from './cmll'
import { LAST_PAIRS, PAIR_IDS, RULE_GROUPS, lastPairScramble, readSeen, seenKey, wayFor } from './lastPair'

let puzzle: Puzzle
beforeAll(async () => {
  puzzle = await loadPuzzle()
})

/** The same numbers on every run. */
const randomFrom = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

describe.each(PAIR_IDS)('the two-corner rule, %s pair', (pair) => {
  const { ways } = LAST_PAIRS[pair]

  it('has one way for everything that two corners can show', () => {
    const all = ways.flatMap((w) => w.seen.map(seenKey))
    expect(all).toHaveLength(9)
    expect(new Set(all).size).toBe(9)
  })

  it('always finishes the block and leaves O, L or Pi', () => {
    const random = randomFrom(7)
    /** The twist of all top corners before the pair goes in: 27 are possible. */
    const starts = new Set<string>()
    for (let i = 0; i < 400; i++) {
      const scramble = lastPairScramble(pair, random)
      const start = puzzle.cube(scramble)
      expect(readProgress(start, puzzle.frames)).toMatchObject({ fb: true, sb: false })
      const where = start.corners.slice(0, 4).toSorted((a, b) => a - b)
      starts.add(where.join())
      const seen = readSeen(start, pair)
      const way = wayFor(pair, seen)
      for (const [k, { alg }] of ways.entries()) {
        const after = puzzle.cube(scramble, parseAlg(alg))
        expect(readProgress(after, puzzle.frames), `${scramble.join(' ')} ${alg}`).toMatchObject({ fb: true, sb: true })
        const corners = topCorners(after)!
        const group = recognise(puzzle, corners)?.group ?? 'o'
        // Only the way of the rule leads to these groups, so an answer is either right or wrong.
        expect(RULE_GROUPS.includes(group), `${scramble.join(' ')} ${seenKey(seen)} ${alg}: ${group}`).toBe(k === way)
      }
    }
    expect(starts.size).toBe(27)
  })

  it('also works after a pair with orange on top is turned over', () => {
    const random = randomFrom(3)
    // Out of the finished block with orange on top, at the right.
    const [normal, orangeTop] = pair === 'front' ? [ways[0].alg, "R U' r'"] : [ways[0].alg, "R' U r"]
    for (let i = 0; i < 60; i++) {
      const before = [...lastPairScramble(pair, random), ...parseAlg(normal), ...parseAlg(orangeTop)]
      const scramble = [...before, ...parseAlg(LAST_PAIRS[pair].over)]
      const alg = parseAlg(ways[wayFor(pair, readSeen(puzzle.cube(scramble), pair))].alg)
      const after = puzzle.cube(scramble, alg)
      expect(readProgress(after, puzzle.frames)).toMatchObject({ fb: true, sb: true })
      expect(RULE_GROUPS).toContain(recognise(puzzle, topCorners(after)!)?.group ?? 'o')
    }
  })
})
