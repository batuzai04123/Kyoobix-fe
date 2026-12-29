/** The five best-known ways to solve a 3x3 cube, for the page that compares them. */

import type { Sticker } from '../cube/isoView'

export interface MethodStep {
  name: string
  /** Is this sticker correct for good after the step? */
  done: (s: Sticker) => boolean
}

export interface Method {
  id: 'beginner' | 'cfop' | 'roux' | 'zz' | 'petrus'
  name: string
  moves: string
  algorithms: string
  turning: string
  start: string
  steps: MethodStep[]
}

const has = (piece: string, side: string) => piece.includes(side)
const isCentre = (piece: string) => piece.length === 1
const isEdge = (piece: string) => piece.length === 2
const isCorner = (piece: string) => piece.length === 3

// Yellow is on top, green in front and orange on the right, as in the rest of the app.
const cross = ({ piece }: Sticker) => isCentre(piece) || (isEdge(piece) && has(piece, 'D'))
const bottomLayer = ({ piece }: Sticker) => isCentre(piece) || has(piece, 'D')
const twoLayers = ({ piece }: Sticker) => isCentre(piece) || !has(piece, 'U')
const topYellow = (s: Sticker) => twoLayers(s) || s.side === 'U'
const all = () => true
const leftBlock = ({ piece }: Sticker) => has(piece, 'L') && !has(piece, 'U')
const bothBlocks = (s: Sticker) => leftBlock(s) || (has(s.piece, 'R') && !has(s.piece, 'U'))
const blocksAndCorners = (s: Sticker) => bothBlocks(s) || isCorner(s.piece)
/** Petrus: the blocks are drawn at the front, where the picture can show them. */
const smallBlock = ({ piece }: Sticker) => ['F', 'R', 'DF', 'DR', 'FR', 'DFR'].includes(piece)
const bigBlock = (s: Sticker) => smallBlock(s) || ['FL', 'DFL', 'DL'].includes(s.piece)

export const METHODS: readonly Method[] = [
  {
    id: 'beginner',
    name: 'Beginner method',
    moves: 'Often 100 or more',
    algorithms: 'About 5 to 8',
    turning: 'Often',
    start: 'Easy. This is the usual first method.',
    steps: [
      { name: 'Bottom cross', done: cross },
      { name: 'Bottom layer', done: bottomLayer },
      { name: 'Middle layer', done: twoLayers },
      { name: 'Top layer', done: all },
    ],
  },
  {
    id: 'cfop',
    name: 'CFOP',
    moves: 'About 55 to 60',
    algorithms: '78. You can start with about 16.',
    turning: 'Usually one to three times',
    start: 'Quite easy after the beginner method. Every step has clear cases.',
    steps: [
      { name: 'Cross', done: cross },
      { name: 'Two layers (F2L)', done: twoLayers },
      { name: 'Top side (OLL)', done: topYellow },
      { name: 'Top pieces (PLL)', done: all },
    ],
  },
  {
    id: 'roux',
    name: 'Roux',
    moves: 'About 48',
    algorithms: '42. You can start with 9.',
    turning: 'Not needed after the First Block',
    start: 'Harder. You learn to build blocks without a list of cases.',
    steps: [
      { name: 'First Block', done: leftBlock },
      { name: 'Second Block', done: bothBlocks },
      { name: 'Top corners (CMLL)', done: blocksAndCorners },
      { name: 'Last six edges', done: all },
    ],
  },
  {
    id: 'zz',
    name: 'ZZ',
    moves: 'A little fewer than CFOP',
    algorithms: '28 for the top layer',
    turning: 'Not needed after the first step',
    start: 'Hard. The first step needs a lot of planning.',
    steps: [
      { name: 'Good edges and cross', done: cross },
      { name: 'Two layers', done: twoLayers },
      { name: 'Top side (OCLL)', done: topYellow },
      { name: 'Top pieces (PLL)', done: all },
    ],
  },
  {
    id: 'petrus',
    name: 'Petrus',
    moves: 'About 45 to 60',
    algorithms: '28 or fewer for the top layer',
    turning: 'Sometimes',
    start: 'Harder. You learn to build blocks without a list of cases.',
    steps: [
      { name: '2x2x2 block', done: smallBlock },
      { name: '2x2x3 block', done: bigBlock },
      { name: 'Good edges, two layers', done: twoLayers },
      { name: 'Top layer', done: all },
    ],
  },
]

const COLOR = { U: 'var(--color-st-yellow)', F: 'var(--color-st-green)', R: 'var(--color-st-orange)' }

/** The colour of a sticker after a step: null when it is not correct yet. */
export const stepColor = (step: MethodStep) => (s: Sticker) => (step.done(s) ? COLOR[s.side] : null)
