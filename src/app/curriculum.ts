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
    title: 'Know the method',
    short: 'Basics',
    color: 'var(--color-st-blue)',
    summary: 'What Roux is, why people choose it, and the language you need before turning.',
    pages: [
      { path: '/basics/what-is-roux', title: 'What Roux is', blurb: 'The whole method in four steps.' },
      { path: '/basics/why-roux', title: 'Why Roux', blurb: 'Fewer moves, no rotations, few algorithms.' },
      { path: '/basics/roux-vs-cfop', title: 'Roux and CFOP compared', blurb: 'Side by side, step by step.' },
      { path: '/basics/pros-and-cons', title: 'Strengths and weaknesses', blurb: 'What you gain and what you give up.' },
      { path: '/basics/terms', title: 'Words and abbreviations', blurb: 'FB, CMLL, LSE and the rest, decoded.' },
      { path: '/basics/notation', title: 'Notation', blurb: 'Read and play every move, with a cube to try them on.' },
    ],
  },
  {
    key: 'fb',
    step: 1,
    title: 'First Block',
    short: 'FB',
    color: 'var(--color-st-red)',
    summary: 'Build the red 1x2x3 on the left by understanding it, not by memorising it.',
    pages: [
      { path: '/first-block/the-block', title: 'Meet the block', blurb: 'Five pieces around the red centre.' },
      { path: '/first-block/free-moves', title: 'What each turn touches', blurb: 'Which turns are safe and which take pieces with them.' },
      { path: '/first-block/shapes', title: 'Pairs, squares and the line', blurb: 'The small shapes a block is made of.' },
      { path: '/first-block/beginner-route', title: 'A route that always works', blurb: 'Bottom edge, then a square, then the last pair.' },
      { path: '/first-block/joining-pieces', title: 'Joining pieces without breaking others', blurb: 'Move out, join, move back.' },
      { path: '/first-block/frameworks', title: 'Fewer moves with frameworks', blurb: 'Plan to three moves from done and finish on autopilot.' },
      { path: '/first-block/inspection', title: 'Planning in inspection', blurb: 'What to look for in fifteen seconds.' },
      { path: '/first-block/practice', title: 'Practice plan', blurb: 'Drills, targets and when to move on.' },
      { path: '/first-block/trainer', title: 'First Block trainer', blurb: 'Scrambles by difficulty, live feedback, every best solution.', kind: 'tool' },
    ],
  },
  {
    key: 'sb',
    step: 2,
    title: 'Second Block',
    short: 'SB',
    color: 'var(--color-st-orange)',
    summary: 'The mirror-image block on the right, built with only R, r, U and M turns.',
    pages: [
      { path: '/second-block/four-turns', title: 'Five pieces, four turns', blurb: 'What is left when the First Block must stay.' },
      { path: '/second-block/r-or-wide', title: 'R or r', blurb: 'The one choice you make in every insert.' },
      { path: '/second-block/bottom-edge', title: 'The bottom-right edge', blurb: 'Seventeen places, one idea.' },
      { path: '/second-block/pairs', title: 'Putting pairs in', blurb: 'Open, over, close.' },
      { path: '/second-block/route', title: 'A route that always works', blurb: 'Edge, square, last pair, with two worked solves.' },
      { path: '/second-block/pair-first', title: 'Pair first', blurb: 'When to leave the bottom edge for later.' },
      { path: '/second-block/stuck-pieces', title: 'Stuck pieces', blurb: 'Take a piece out and make the pair on the way.' },
      { path: '/second-block/lookahead', title: 'Seeing the next pair', blurb: 'Where to look while your hands finish.' },
      { path: '/second-block/from-first-block', title: 'From the First Block', blurb: 'Close the gap between the two blocks.' },
      { path: '/second-block/trainer', title: 'Second Block trainer', blurb: 'By difficulty, or the last pair only.', kind: 'tool' },
    ],
  },
  {
    key: 'cmll',
    step: 3,
    title: 'CMLL',
    short: 'CMLL',
    color: 'var(--color-st-yellow)',
    summary: 'Solve the four top corners in two looks first, then in one.',
    pages: [
      { path: '/cmll/the-step', title: 'What the step does', blurb: 'Two jobs, and two ways to do them.' },
      { path: '/cmll/reading-the-top', title: 'Reading the top', blurb: 'Eight yellow patterns.' },
      { path: '/cmll/two-look-twist', title: 'First look: twist', blurb: 'Seven sequences.' },
      { path: '/cmll/two-look-place', title: 'Second look: place', blurb: 'Two sequences.' },
      { path: '/cmll/recognition', title: 'Recognising all 42', blurb: 'Three stickers are always enough.' },
      { path: '/cmll/memory', title: 'Learning and keeping them', blurb: 'What order, and how to make them stick.' },
      { path: '/cmll/cases', title: 'All 42 cases', blurb: 'Every case with up to three sequences.', kind: 'tool' },
      { path: '/cmll/trainer', title: 'Corner trainer', blurb: 'Patterns, cases and sequences, timed.', kind: 'tool' },
    ],
  },
  {
    key: 'lse',
    step: 4,
    title: 'Last Six Edges',
    short: 'LSE',
    color: 'var(--color-st-green)',
    summary: 'Finish with only M and U turns: orient, place two edges, solve the middle.',
    pages: [
      { path: '/last-six-edges/whats-left', title: 'What is left', blurb: 'Three small parts, one worked ending.' },
      { path: '/last-six-edges/turning-m', title: 'Turning M well', blurb: 'Grip, fingers and four drills.' },
      { path: '/last-six-edges/good-and-bad', title: 'Good and bad edges', blurb: 'The one thing to see first.' },
      { path: '/last-six-edges/orienting', title: 'Orienting', blurb: 'Everything becomes an arrow.' },
      { path: '/last-six-edges/left-and-right', title: 'Left and right edges', blurb: 'Down together, up together.' },
      { path: '/last-six-edges/last-four', title: 'The last four edges', blurb: 'Ninety-six positions, a few ideas.' },
      { path: '/last-six-edges/joining', title: 'Joining the parts', blurb: 'No gaps, and a practice plan.' },
      { path: '/last-six-edges/eolr', title: 'Two parts at once (EOLR)', blurb: 'The main advanced technique.' },
      { path: '/last-six-edges/trainer', title: 'Last Six Edges trainer', blurb: 'Each part alone, or all together.', kind: 'tool' },
    ],
  },
  {
    key: 'solve',
    step: null,
    title: 'Whole solves',
    short: 'Solve',
    color: 'var(--color-st-blue)',
    summary: 'Put the four steps together, time them, and see which one to practise.',
    pages: [
      { path: '/solve/example', title: 'Example solve', blurb: 'Any scramble, solved and explained.', kind: 'tool' },
      { path: '/solve/guided', title: 'Guided solve', blurb: 'Solve on screen, with help when you ask.', kind: 'tool' },
      { path: '/solve/timer', title: 'Timer', blurb: 'For your real cube, with a split for each step.', kind: 'tool' },
      { path: '/solve/reconstruct', title: 'Solve splitter', blurb: 'Paste a solve, see each step and its length.', kind: 'tool' },
    ],
  },
]

export const ALL_PAGES: (PageEntry & { section: Section })[] = SECTIONS.flatMap((section) =>
  section.pages.map((p) => ({ ...p, section })),
)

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
