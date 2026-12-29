/** A turn in plain words, and as arrows on the cube, for people who cannot read the letters yet. */

import type { Travel } from './insight'
import { moveAmount, moveFamily, type MoveStr } from './moves'

type Ways = [normal: string, prime: string]
const UP: Ways = ['up, away from you', 'down, towards you']
const DOWN: Ways = ['down, towards you', 'up, away from you']
const LEFT: Ways = ['to the left', 'to the right']
const RIGHT: Ways = ['to the right', 'to the left']
const CLOCK: Ways = ['to the right, like a clock', 'to the left, against the clock']

/** What turns, which way, and the places (seen from the front) where an arrow shows it best. */
const TURNS: Record<string, { what: string; ways: Ways; from: string[] }> = {
  R: { what: 'the right side', ways: UP, from: ['FR'] },
  L: { what: 'the left side', ways: DOWN, from: ['FL'] },
  M: { what: 'the middle slice', ways: DOWN, from: ['F'] },
  r: { what: 'the right side and the middle slice together', ways: UP, from: ['FR', 'F'] },
  l: { what: 'the left side and the middle slice together', ways: DOWN, from: ['FL', 'F'] },
  U: { what: 'the top layer', ways: LEFT, from: ['UF'] },
  D: { what: 'the bottom layer', ways: RIGHT, from: ['DF'] },
  F: { what: 'the front side', ways: CLOCK, from: ['UF'] },
  B: { what: 'the back side', ways: LEFT, from: ['UB'] },
  x: { what: 'the whole cube', ways: UP, from: ['FR', 'FL'] },
  y: { what: 'the whole cube', ways: LEFT, from: ['UF', 'DF'] },
  z: { what: 'the whole cube', ways: CLOCK, from: ['UF', 'UB'] },
}

/** For example "Turn the middle slice up, away from you." Null for a turn this app does not use. */
export function moveWords(move: MoveStr): string | null {
  const turn = TURNS[moveFamily(move)]
  if (!turn) return null
  const amount = moveAmount(move)
  if (amount === 2) return `Turn ${turn.what} two times. Both directions work.`
  return `Turn ${turn.what} ${turn.ways[amount === 1 ? 0 : 1]}.`
}

/** Arrows that show the turn on the cube. */
export function moveArrows(move: MoveStr): Travel[] {
  return (TURNS[moveFamily(move)]?.from ?? []).map((from) => ({ from, move }))
}
