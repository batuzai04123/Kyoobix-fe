/** Reading moves that a person typed or pasted, comments and all. */

import { appendMove } from './moves'

const TURN = /([UDLRFB])w([2'’3]*)|([UDLRFBudlrfbMESxyz])([2'’3]*)/y
const SUFFIX: Record<string, string> = { '': '', '2': '2', "2'": '2', "'2": '2', "'": "'", '3': "'", "3'": '' }

export interface ReadResult {
  moves: string[]
  /** The first thing that could not be read, if any. */
  problem: string | null
}

/**
 * Accepts standard notation: wide turns as r or Rw, brackets, line breaks,
 * and notes after // on any line.
 */
export function readAlg(text: string): ReadResult {
  const moves: string[] = []
  const words = text
    .split('\n')
    .map((line) => line.replace(/\/\/.*$/, ''))
    .join(' ')
    .replace(/[()[\],]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  for (const word of words) {
    // One word may hold several turns, as in "RUR'U'".
    TURN.lastIndex = 0
    while (TURN.lastIndex < word.length) {
      const m = TURN.exec(word)
      const suffix = m && SUFFIX[(m[2] ?? m[4]).replace(/’/g, "'")]
      if (!m || suffix === undefined || suffix === null) return { moves, problem: word }
      moves.push((m[1] ? m[1].toLowerCase() : m[3]) + suffix)
    }
  }
  return { moves, problem: null }
}

/** Turns of one layer in a row written as one (R R is R2). */
export const tidy = (moves: readonly string[]): string[] => moves.reduce<string[]>(appendMove, [])
