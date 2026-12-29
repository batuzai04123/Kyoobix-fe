/**
 * The table of contents. One entry per page; the sidebar, the "next lesson"
 * links and the overview roadmap are all drawn from this list.
 */

export type StepKey = 'basics' | 'fb' | 'sb' | 'cmll' | 'lse' | 'solve'

export interface PageEntry {
  path: string
  title: string
  /** One line for the roadmap. */
  blurb: string
  kind?: 'lesson' | 'tool'
}

export interface Section {
  key: StepKey
  /** Order in an actual solve; basics come before step 1. */
  step: number | null
  title: string
  short: string
  /** Sticker colour that marks this step everywhere in the app. */
  color: string
  summary: string
  pages: PageEntry[]
}

export const SECTIONS: Section[] = [
  {
    key: 'basics',
    step: null,
    title: 'About Roux',
    short: 'Basics',
    color: 'var(--color-st-blue)',
    summary: 'What Roux is, why people like it, and the words and letters you need to know.',
    pages: [
      { path: '/basics/what-is-roux', title: 'What is Roux?', blurb: 'The four steps of the method.' },
      { path: '/basics/why-roux', title: 'Why learn Roux?', blurb: 'Fewer moves and less to memorise.' },
      { path: '/basics/roux-vs-cfop', title: 'Roux and CFOP', blurb: 'How the two methods are different.' },
      { path: '/basics/pros-and-cons', title: 'Good and bad points', blurb: 'What is easy and what is hard in Roux.' },
      { path: '/basics/terms', title: 'Words and short names', blurb: 'What FB, CMLL, LSE and other words mean.' },
      { path: '/basics/notation', title: 'How to read moves', blurb: 'What each letter means, with a cube to try it on.' },
    ],
  },
  {
    key: 'fb',
    step: 1,
    title: 'First Block',
    short: 'FB',
    color: 'var(--color-st-red)',
    summary: 'Build the red 1x2x3 block on the left. You do not need to memorise any moves.',
    pages: [
      { path: '/first-block/the-block', title: 'Meet the block', blurb: 'The five pieces around the red centre.' },
      { path: '/first-block/free-moves', title: 'Which pieces each turn moves', blurb: 'Learn which turns are safe.' },
      { path: '/first-block/shapes', title: 'Pairs, squares and lines', blurb: 'The small shapes that make a block.' },
      { path: '/first-block/beginner-route', title: 'An easy way to build it', blurb: 'First the bottom edge, then a square, then the last pair.' },
      { path: '/first-block/joining-pieces', title: 'How to join pieces', blurb: 'Make a pair and put it in.' },
      { path: '/first-block/frameworks', title: 'Use fewer moves', blurb: 'Learn positions that you can always finish.' },
      { path: '/first-block/inspection', title: 'Plan before you start', blurb: 'How to choose where to start, in 15 seconds.' },
      { path: '/first-block/practice', title: 'Practice plan', blurb: 'Five stages, each with a clear goal.' },
      { path: '/first-block/trainer', title: 'First Block trainer', blurb: 'Practise at any level, with a guide and all the best solutions.', kind: 'tool' },
    ],
  },
  {
    key: 'sb',
    step: 2,
    title: 'Second Block',
    short: 'SB',
    color: 'var(--color-st-orange)',
    summary: 'Build the orange 1x2x3 block on the right. Use only R, r, U and M turns.',
    pages: [
      { path: '/second-block/four-turns', title: 'Five pieces, four turns', blurb: 'How to build it without breaking the First Block.' },
      { path: '/second-block/r-or-wide', title: 'R or r?', blurb: 'When to turn one layer, and when to turn two.' },
      { path: '/second-block/bottom-edge', title: 'The bottom-right edge', blurb: 'One idea for all 17 positions.' },
      { path: '/second-block/pairs', title: 'Put the pairs in', blurb: 'Open the slot, move the pair, close the slot.' },
      { path: '/second-block/route', title: 'An easy way to build it', blurb: 'The bottom edge, one pair, then the other pair.' },
      { path: '/second-block/pair-first', title: 'Start with a pair', blurb: 'When to solve the bottom edge later.' },
      { path: '/second-block/stuck-pieces', title: 'Stuck pieces', blurb: 'Take a piece out and join the pair at the same time.' },
      { path: '/second-block/lookahead', title: 'Find the next pair early', blurb: 'Where to look while you turn.' },
      { path: '/second-block/from-first-block', title: 'From the First Block to the Second', blurb: 'How to continue without stopping.' },
      { path: '/second-block/trainer', title: 'Second Block trainer', blurb: 'Practise at any level, or only the last pair.', kind: 'tool' },
    ],
  },
  {
    key: 'cmll',
    step: 3,
    title: 'CMLL',
    short: 'CMLL',
    color: 'var(--color-st-yellow)',
    summary: 'Solve the four top corners. Start with nine algorithms, and learn more later.',
    pages: [
      { path: '/cmll/the-step', title: 'What this step does', blurb: 'Two things to fix, and two ways to do it.' },
      { path: '/cmll/reading-the-top', title: 'The eight patterns', blurb: 'How to recognise the yellow patterns.' },
      { path: '/cmll/two-look-twist', title: 'First look: twist the corners', blurb: 'Seven algorithms.' },
      { path: '/cmll/two-look-place', title: 'Second look: place the corners', blurb: 'Two algorithms.' },
      { path: '/cmll/recognition', title: 'Recognise all 42 cases', blurb: 'You only need to compare three stickers.' },
      { path: '/cmll/memory', title: 'Learn and remember them', blurb: 'Which cases to learn first, and how to remember them.' },
      { path: '/cmll/cases', title: 'All 42 cases', blurb: 'Up to three algorithms for each case.', kind: 'tool' },
      { path: '/cmll/trainer', title: 'Corner trainer', blurb: 'Practise patterns, cases and algorithms, with a timer.', kind: 'tool' },
    ],
  },
  {
    key: 'lse',
    step: 4,
    title: 'Last Six Edges',
    short: 'LSE',
    color: 'var(--color-st-green)',
    summary: 'Finish the cube with only M and U turns.',
    pages: [
      { path: '/last-six-edges/whats-left', title: 'What is left', blurb: 'The three parts of this step.' },
      { path: '/last-six-edges/turning-m', title: 'How to turn M', blurb: 'Where to put your fingers, and four exercises.' },
      { path: '/last-six-edges/good-and-bad', title: 'Good and bad edges', blurb: 'How to see which edges are bad.' },
      { path: '/last-six-edges/orienting', title: 'Fix the bad edges', blurb: 'Use the arrow, a shape with a three-move solution.' },
      { path: '/last-six-edges/left-and-right', title: 'Left and right edges', blurb: 'Bring both down, then both up.' },
      { path: '/last-six-edges/last-four', title: 'The last four edges', blurb: 'Finish the middle slice.' },
      { path: '/last-six-edges/joining', title: 'Do not stop between parts', blurb: 'How to go from one part to the next.' },
      { path: '/last-six-edges/eolr', title: 'Two parts at once (EOLR)', blurb: 'An advanced way to save moves.' },
      { path: '/last-six-edges/trainer', title: 'Last Six Edges trainer', blurb: 'Practise one part, or all three.', kind: 'tool' },
    ],
  },
  {
    key: 'solve',
    step: null,
    title: 'Full solves',
    short: 'Solve',
    color: 'var(--color-st-blue)',
    summary: 'Do all four steps together, and find out which one to practise.',
    pages: [
      { path: '/solve/example', title: 'Example solve', blurb: 'See how to solve any scramble, with explanations.', kind: 'tool' },
      { path: '/solve/guided', title: 'Guided solve', blurb: 'Solve on the screen and ask for help when you need it.', kind: 'tool' },
      { path: '/solve/timer', title: 'Timer', blurb: 'Time your real cube, and see how long each step takes.', kind: 'tool' },
      { path: '/solve/reconstruct', title: 'Check a solve', blurb: 'Enter your moves and see how many each step needed.', kind: 'tool' },
    ],
  },
]

/** One place to practise each step, and one for the whole solve: what people come back for. */
export const TRAINERS: { path: string; name: string; section: Section }[] = (
  [
    ['fb', '/first-block/trainer', 'First Block'],
    ['sb', '/second-block/trainer', 'Second Block'],
    ['cmll', '/cmll/trainer', 'CMLL'],
    ['lse', '/last-six-edges/trainer', 'Last Six Edges'],
    ['solve', '/solve/guided', 'Full solve'],
  ] as const
).map(([key, path, name]) => ({ path, name, section: SECTIONS.find((s) => s.key === key)! }))

export const ALL_PAGES: (PageEntry & { section: Section })[] = SECTIONS.flatMap((section) =>
  section.pages.map((p) => ({ ...p, section })),
)

/** Not part of the course: no "next lesson" and nothing to mark as done. */
export const ABOUT = { path: '/about', title: 'About and credits' }

/** The whole method on one page. Also not part of the course: it repeats the main points of the lessons. */
export const TUTORIAL = {
  path: '/roux-method-tutorial',
  title: 'Roux method tutorial for the Rubik’s Cube',
  /** Its name in the menu and on buttons. */
  short: 'Tutorial on one page',
}

/** All algorithms on paper. "npm run pdf" makes the file. */
export const SHEET = {
  path: '/roux-algorithms',
  title: 'Roux algorithms: printable PDF',
  short: 'Algorithms to print',
  file: '/kyoobix-roux-algorithms.pdf',
}

/** For people who are still choosing a method. */
export const METHODS_PAGE = {
  path: '/rubiks-cube-methods',
  title: 'Rubik’s Cube methods: which one is for you?',
  short: 'Compare methods',
}

export function findPage(path: string) {
  return ALL_PAGES.find((p) => p.path === path)
}

export function neighbours(path: string) {
  const i = ALL_PAGES.findIndex((p) => p.path === path)
  return {
    prev: i > 0 ? ALL_PAGES[i - 1] : null,
    next: i >= 0 && i < ALL_PAGES.length - 1 ? ALL_PAGES[i + 1] : null,
  }
}
