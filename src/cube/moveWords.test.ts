import { describe, expect, it } from 'vitest'
import { CMLL_CASES, PLACE_ALGS, TWIST_ALGS } from '../content/cmll'
import { positionAfter, turnPath } from './arrows'
import { LSE_MOVES } from './lse'
import { moveArrows, moveWords } from './moveWords'
import { parseAlg } from './moves'

/** The side a piece goes to, for one that starts where the reader looks. */
const SEEN: Record<string, [from: string, toward: Record<string, string>]> = {
  R: ['FR', { U: 'up', D: 'down' }],
  L: ['FL', { U: 'up', D: 'down' }],
  M: ['UF', { F: 'down', B: 'up' }],
  r: ['FR', { U: 'up', D: 'down' }],
  l: ['FL', { U: 'up', D: 'down' }],
  U: ['UF', { L: 'left', R: 'right' }],
  D: ['DF', { L: 'left', R: 'right' }],
  F: ['UF', { L: 'left', R: 'right' }],
  B: ['UB', { L: 'left', R: 'right' }],
  x: ['FR', { U: 'up', D: 'down' }],
  y: ['UF', { L: 'left', R: 'right' }],
  z: ['UF', { L: 'left', R: 'right' }],
}

describe('turns in words', () => {
  it('say the direction in which the layer really goes', () => {
    for (const [family, [from, toward]] of Object.entries(SEEN))
      for (const move of [family, `${family}'`]) {
        const to = positionAfter(from, move)
        // "UF" with M is "DF": the part that changed says which way it went.
        const word = family === 'M' ? (to.includes('D') ? 'down' : 'up') : Object.entries(toward).find(([f]) => to.includes(f))![1]
        const words = moveWords(move)!
        expect(words, `${move}: ${from} to ${to}`).toContain(` ${word}`)
        const other = { up: 'down', down: 'up', left: 'to the right', right: 'to the left' }[word]!
        expect(words.replace('the left side', '').replace('the right side', ''), move).not.toContain(` ${other}`)
      }
  })

  it('exist, with an arrow, for every turn the help can show', () => {
    const algs = [...CMLL_CASES.flatMap((c) => c.algs), ...TWIST_ALGS.map((t) => t.alg), ...PLACE_ALGS.map((p) => p.alg)]
    const all = new Set([...algs.flatMap(parseAlg), ...LSE_MOVES, ...['R', 'L', 'U', 'D', 'F', 'B', 'M', 'r'].flatMap((f) => [f, `${f}'`, `${f}2`])])
    for (const move of all) {
      expect(moveWords(move), move).not.toBeNull()
      const arrows = moveArrows(move)
      expect(arrows.length, move).toBeGreaterThan(0)
      for (const a of arrows) for (const p of turnPath(a.from, a.move)) expect(p.every(Number.isFinite), move).toBe(true)
    }
  })
})
