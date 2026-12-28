/**
 * One whole solve for the tutorial page. Each part starts where the part
 * before it ended. demosTutorial.test.ts checks every claim in the notes.
 */

import type { SolveStep } from '../cube/coach'
import type { DemoDef } from './demos'

/** Done on a solved cube, with yellow on top and green in front. */
export const TUTORIAL_SCRAMBLE = "F2 U' B' U2 D2 F2 U' R F2 L2"

const PARTS: Record<SolveStep, Omit<DemoDef, 'scramble'>> = {
  fb: {
    title: 'Step 1, the First Block (5 moves)',
    steps: [
      {
        alg: "L'",
        note: "Bottom edge. The white-red edge is on the left side at the back, with red facing left. L' turns it down to the bottom.",
      },
      {
        alg: 'B2 U2 F2',
        note: 'Front pair. The green-red edge is at the front-right. Its corner is at the bottom, at the back-right. B2 moves the corner to the top. U2 moves it to the front, above the edge. Now they are a pair. F2 turns the pair to the left, next to the bottom edge. Now you have a square.',
      },
      {
        alg: 'B',
        note: 'Back pair. The blue-red edge and its corner were next to each other from the start, and U2 moved them to the back. B turns them into place. The First Block is finished.',
      },
    ],
  },
  sb: {
    title: 'Step 2, the Second Block (11 moves)',
    steps: [
      {
        alg: "r' U' R2",
        note: "Bottom edge. The white-orange edge is on top at the back. r' moves it to the front. U' moves it to the right side. R2 turns it down into place.",
      },
      {
        alg: "U r' U' R",
        note: "Back pair. The blue-orange edge and its corner are already a pair on top. U moves the pair to the back. r' moves it to the front and opens the back-right slot. U' puts the pair on top of the bottom edge. R turns all three pieces into place. Now you have a square.",
      },
      {
        alg: "U2 R U R'",
        note: "Front pair. U2 moves the corner to the front-right and the green-orange edge to the back. R moves the corner next to the edge and opens the front-right slot. U moves the pair above the slot, and R' closes it. The Second Block is finished.",
      },
    ],
  },
  cmll: {
    title: 'Step 3, the top corners (22 moves)',
    steps: [
      {
        alg: 'U',
        note: 'First look. Only one corner has yellow on top. This pattern is called Sune. U moves that corner to the front-left. Now the front-right corner shows yellow on the front.',
      },
      { alg: "R U R' U R U2 R'", note: 'This is the Sune algorithm. Now all four corners have yellow on top.' },
      {
        alg: 'U2',
        note: 'Second look. The two corner stickers on the right side are both green, so these two corners are correct. U2 moves them to the left.',
      },
      {
        alg: "R U R' F' R U R' U' R' F R2 U' R'",
        note: 'This algorithm swaps the two corners on the right. All four corners are correct now. The top layer still needs a half turn, but the last step will do that.',
      },
    ],
  },
  lse: {
    title: 'Step 4, the last six edges (12 moves)',
    steps: [
      {
        alg: "U'",
        note: "Part 1: fix the bad edges. Four edges are bad: three on top (front, back and left) and one at the bottom-front. This shape is called an arrow. U' turns the arrow until it points to the front.",
      },
      { alg: "M' U M'", note: 'These three moves solve the arrow. Now every edge has yellow or white facing up or down.' },
      {
        alg: "U'",
        note: "Part 2: the left and right edges. Yellow-orange is at the bottom-back, and yellow-red is on top at the left. U' moves yellow-red to the front.",
      },
      {
        alg: "M U2 M'",
        note: "M moves yellow-red down and brings yellow-orange up at the back. U2 moves yellow-orange to the front. M' moves it to the back again and brings yellow-red up at the front. Now both edges are between their own corners.",
      },
      { alg: "U'", note: 'This turn brings the two edges to the left and right.' },
      {
        alg: "M' U2 M",
        note: 'Part 3: the middle slice. The yellow-green edge is at the bottom-front, and the white-green edge is above it. These three moves put both in place and give the top layer its half turn. The cube is solved.',
      },
    ],
  },
}

const allMoves = (step: SolveStep) => PARTS[step].steps.map((s) => s.alg).join(' ')

/** The four parts, each with the position it starts from. */
export const TUTORIAL_SOLVE: Record<SolveStep, DemoDef> = {
  fb: { ...PARTS.fb, scramble: TUTORIAL_SCRAMBLE },
  sb: { ...PARTS.sb, scramble: [TUTORIAL_SCRAMBLE, allMoves('fb')].join(' ') },
  cmll: { ...PARTS.cmll, scramble: [TUTORIAL_SCRAMBLE, allMoves('fb'), allMoves('sb')].join(' ') },
  lse: { ...PARTS.lse, scramble: [TUTORIAL_SCRAMBLE, allMoves('fb'), allMoves('sb'), allMoves('cmll')].join(' ') },
}
