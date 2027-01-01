/**
 * The settings of the block trainers, and the short form of them that is
 * saved with every scramble. An older scramble can be opened again with the
 * settings it was made for.
 */

import type { BlockId } from '../../cube/block'
import type { MaskMode } from '../../cube/mask'
import type { Level } from './parts'

/**
 * What keeps its colours after the first turn. With anything but the block,
 * the block is turned from memory: planned first, then turned without seeing
 * its pieces. `next` shows the pieces of the Second Block instead, because
 * that is where the eyes go in a real solve.
 */
export type Shown = 'block' | 'nothing' | 'next'

export interface Settings {
  level: Level
  scramble: 'short' | 'full'
  mask: MaskMode
  /** Show how many moves remain after every turn. */
  coach: boolean
  /** First Block only: stop at the block, or solve the bottom-right edge with it. */
  goal: 'block' | 'plus'
  /** First Block only. */
  shown: Shown
}

export const DEFAULTS: Settings = { level: 3, scramble: 'short', mask: 'block', coach: true, goal: 'block', shown: 'block' }

/** The levels of the simple trainer, easiest first. */
export const SIMPLE_LEVELS: Record<BlockId, { value: Level; label: string }[]> = {
  fb: [
    { value: 3, label: 'Easy: 3 moves' },
    { value: 5, label: 'Medium: 5 moves' },
    { value: 7, label: 'Hard: 7 moves' },
    { value: 'real', label: 'Like real scrambles' },
  ],
  sb: [
    { value: 3, label: 'Easy: 3 moves' },
    { value: 'frontPair', label: 'Last pair, front' },
    { value: 'backPair', label: 'Last pair, back' },
    { value: 'real', label: 'Like real scrambles' },
  ],
}

/**
 * What the simple trainer uses: the chosen level, or the nearest easier one that
 * it has, and the usual choice for everything that it does not show. The other
 * choices stay saved for the advanced trainer.
 */
export function simpleSettings(block: BlockId, chosen: Settings): Settings {
  const levels = SIMPLE_LEVELS[block].map((l) => l.value)
  const nearest = levels.filter((l) => typeof l === 'number' && typeof chosen.level === 'number' && l <= chosen.level).at(-1)
  return { ...DEFAULTS, level: levels.includes(chosen.level) ? chosen.level : (nearest ?? levels[0]) }
}

/** The settings that decide what a case is like and how it is judged, as saved with it. */
export const kindOf = (s: Pick<Settings, 'level' | 'scramble'>, plus: boolean, memory = false) =>
  plus ? 'plus' : `${s.level}/${s.scramble}${memory ? '/memory' : ''}`

export function settingsOf(kind: string): Partial<Settings> {
  if (kind === 'plus') return { goal: 'plus' }
  const [level, scramble, how] = kind.split('/')
  return {
    goal: 'block',
    level: Number(level) || (level as Level),
    scramble: scramble === 'full' ? 'full' : 'short',
    shown: how === 'memory' ? 'nothing' : 'block',
  }
}

export function kindLabel(kind: string): string {
  const { goal, level, scramble, shown } = settingsOf(kind)
  if (goal === 'plus') return 'block and next edge'
  const what =
    typeof level === 'number'
      ? `${level} ${level === 1 ? 'move' : 'moves'}`
      : level === 'frontPair'
        ? 'last pair, front'
        : level === 'backPair'
          ? 'last pair, back'
          : level === 'prepare'
            ? 'prepare the last pair'
            : 'like a real scramble'
  return [what, scramble === 'full' && 'whole cube', shown !== 'block' && 'from memory'].filter(Boolean).join(', ')
}
