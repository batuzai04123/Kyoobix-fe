/**
 * The coach: given any position in a Roux solve, work out which step it is
 * at, how to finish that step, and why each group of moves is there. The
 * example solves and the guided solve are both built on this.
 */

import { algFor, caseTitle, recognise } from '../content/cmll'
import type { SolverClient } from '../solver/client'
import { annotateChunks } from './annotate'
import { blockCoord } from './block'
import { cornersSolved, topCorners } from './cmll'
import { moveFamily } from './moves'
import { lseFromCube, lseRoute, readOrientation, solveLse, type LseTables } from './lse'
import type { Puzzle } from './puzzle'
import { tidy } from './readAlg'
import { readProgress } from './whole'

export type SolveStep = 'fb' | 'sb' | 'cmll' | 'lse'
export const SOLVE_STEPS: SolveStep[] = ['fb', 'sb', 'cmll', 'lse']
export const STEP_NAME: Record<SolveStep, string> = {
  fb: 'First Block',
  sb: 'Second Block',
  cmll: 'Top corners (CMLL)',
  lse: 'Last six edges',
}

export interface Chunk {
  moves: string[]
  note: string
}

export interface StepPlan {
  step: SolveStep
  chunks: Chunk[]
  moves: string[]
}

export interface CoachTools {
  puzzle: Puzzle
  fb: SolverClient
  sb: SolverClient
  lse: LseTables
}

/** The step a position is at, or null when the cube is solved. */
export function currentStep(puzzle: Puzzle, scramble: readonly string[], moves: readonly string[]): SolveStep | null {
  const p = readProgress(puzzle.cube(scramble, moves), puzzle.frames)
  if (p.solved) return null
  if (!p.fb) return 'fb'
  if (!p.sb) return 'sb'
  return p.corners ? 'lse' : 'cmll'
}

/** 'route' follows the lessons; 'short' uses as few moves as possible. */
export type CoachStyle = 'route' | 'short'

/** "Back square. U' r: joins the corner and the edge. B: back square is home." */
function stageNote(label: string, inner: readonly Chunk[]): string {
  const lower = (s: string) => (/^(First|Second) Block/.test(s) ? s : s[0].toLowerCase() + s.slice(1))
  if (inner.length === 1) return `${label}. ${inner[0].note}.`
  return [`${label}.`, ...inner.map((c) => `${c.moves.join(' ')}: ${lower(c.note)}.`)].join(' ')
}

export async function planStep(
  tools: CoachTools,
  scramble: readonly string[],
  style: CoachStyle,
): Promise<StepPlan | null> {
  const { puzzle } = tools
  const step = currentStep(puzzle, scramble, [])
  if (!step) return null

  if (step === 'fb' || step === 'sb') {
    const state = puzzle.blockState(step, scramble)
    if (!state.centerHome) return null
    const analysis = await tools[step].analyze(blockCoord(state), 0, 1)
    if (style === 'short') {
      const moves = analysis.solutions[0]?.moves ?? []
      return { step, moves, chunks: annotateChunks(puzzle, scramble, moves, step) }
    }
    const chunks: Chunk[] = []
    let done: string[] = []
    for (const stage of analysis.routes[0]?.stages ?? []) {
      if (stage.moves.length === 0) continue
      const inner = annotateChunks(puzzle, [...scramble, ...done], stage.moves, step)
      chunks.push({ moves: stage.moves, note: stageNote(stage.label, inner) })
      done = [...done, ...stage.moves]
    }
    // Where one stage ends with the layer the next one starts with, the two
    // turns become one. The stages then no longer stand on their own, so
    // describe the joined sequence instead.
    const joined = tidy(done)
    if (joined.length < done.length) {
      return { step, moves: joined, chunks: annotateChunks(puzzle, scramble, joined, step) }
    }
    return { step, moves: done, chunks }
  }

  const cube = puzzle.cube(scramble)
  if (step === 'cmll') {
    const corners = topCorners(cube)
    if (!corners || cornersSolved(corners)) return null
    const found = recognise(puzzle, corners)
    const moves = found && algFor(puzzle, corners, found.algs[0])
    if (!found || !moves) return null
    return { step, moves, chunks: [{ moves, note: `The case is ${caseTitle(found)}. One sequence solves all four corners.` }] }
  }

  const state = lseFromCube(cube)
  if (!state) return null
  if (style === 'short') {
    const moves = solveLse(tools.lse, '4c', state, 0, 1)[0] ?? []
    return { step, moves, chunks: [{ moves, note: 'The shortest finish from here, all three parts at once.' }] }
  }
  const o = readOrientation(state)
  const bad = o.badTop.length + o.badBottom.length
  const notes = {
    '4a': !o.centersReady
      ? 'Orient. The yellow or white centre comes back to the top and every edge is turned the right way.'
      : `Orient. ${bad} edges were turned the wrong way (${o.badTop.length} on top, ${o.badBottom.length} below); now none are.`,
    '4b': 'Left and right edges. Yellow-red and yellow-orange join their corners.',
    '4c': 'The middle slice, and the last turn of the top. Solved.',
  }
  const chunks: Chunk[] = []
  for (const part of lseRoute(tools.lse, state)) {
    if (part.moves.length === 0) continue
    const last = chunks[chunks.length - 1]
    // Two parts that meet in the same layer are turned as one.
    if (last && moveFamily(last.moves[last.moves.length - 1]) === moveFamily(part.moves[0])) {
      last.moves = tidy([...last.moves, ...part.moves])
      last.note = `${last.note} ${notes[part.goal]}`
    } else {
      chunks.push({ moves: part.moves, note: notes[part.goal] })
    }
  }
  return { step, moves: chunks.flatMap((c) => c.moves), chunks }
}

/** A complete solve of a scramble, step by step. */
export async function planSolve(tools: CoachTools, scramble: readonly string[], style: CoachStyle): Promise<StepPlan[]> {
  const plans: StepPlan[] = []
  let at = [...scramble]
  for (let i = 0; i < 6; i++) {
    const plan = await planStep(tools, at, style)
    if (!plan || plan.moves.length === 0) break
    plans.push(plan)
    at = [...at, ...plan.moves]
  }
  return plans
}

