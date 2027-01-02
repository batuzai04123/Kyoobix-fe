/**
 * The table of contents. Every step has one page with all its lessons, and
 * tools with a page of their own. The menu, the "On this page" list, the home
 * page and the links from older addresses are all drawn from this list.
 */

export type StepKey = 'basics' | 'fb' | 'sb' | 'cmll' | 'lse' | 'solve'

export interface Lesson {
  /** Its place on the page of its step: "/first-block#inspection". No two lessons share one. */
  id: string
  title: string
  /** Comes after the point where a new solver can stop and go on with the next step. */
  later?: true
}

export interface Tool {
  path: string
  title: string
  /** One line for the home page. */
  blurb: string
}

export interface Section {
  key: StepKey
  /** Order in an actual solve; basics come before step 1. */
  step: number | null
  title: string
  /** The short name that cubers use. */
  short: string
  /** Sticker colour that marks this step everywhere in the app. */
  color: string
  summary: string
  /** The page with the lessons. Null when there are only tools. */
  path: string | null
  lessons: Lesson[]
  /** What the reader sees between the first lessons and the later ones. */
  pause?: { title: string; text: string; later: string }
  tools: Tool[]
}

export const SECTIONS: Section[] = [
  {
    key: 'basics',
    step: null,
    title: 'About Roux',
    short: 'Basics',
    color: 'var(--color-st-blue)',
    summary: 'What Roux is, why people like it, and the words and letters you need to know.',
    path: '/basics',
    lessons: [
      { id: 'what-is-roux', title: 'What is Roux?' },
      { id: 'notation', title: 'How to read moves' },
      { id: 'terms', title: 'Words and short names' },
      { id: 'why-roux', title: 'Why learn Roux?', later: true },
      { id: 'roux-vs-cfop', title: 'Roux and CFOP', later: true },
      { id: 'pros-and-cons', title: 'Good and bad points', later: true },
    ],
    pause: {
      title: 'You are ready for the First Block',
      text: 'You know the four steps and how to read moves. You can start to build now. The lessons below are about the method itself: why people like it, and what is hard.',
      later: 'More about Roux',
    },
    tools: [],
  },
  {
    key: 'fb',
    step: 1,
    title: 'First Block',
    short: 'FB',
    color: 'var(--color-st-red)',
    summary: 'Build the red 1x2x3 block on the left. You do not need to memorise any moves.',
    path: '/first-block',
    lessons: [
      { id: 'the-block', title: 'Meet the block' },
      { id: 'free-moves', title: 'Which pieces each turn moves' },
      { id: 'shapes', title: 'Pairs, squares and lines' },
      { id: 'beginner-route', title: 'An easy way to build it' },
      { id: 'joining-pieces', title: 'How to join pieces' },
      { id: 'frameworks', title: 'Use fewer moves', later: true },
      { id: 'inspection', title: 'Plan before you start', later: true },
      { id: 'practice', title: 'Practice plan', later: true },
    ],
    pause: {
      title: 'New to Roux? You can stop here for now',
      text: 'You know enough to build the First Block. Practise it until you can finish it every time, and then go to the Second Block. Come back later for the lessons below. They help you use fewer moves and plan the block before you start.',
      later: 'To get faster',
    },
    tools: [
      { path: '/first-block/trainer', title: 'First Block trainer', blurb: 'Practise at any level, with a guide and all the best solutions.' },
    ],
  },
  {
    key: 'sb',
    step: 2,
    title: 'Second Block',
    short: 'SB',
    color: 'var(--color-st-orange)',
    summary: 'Build the orange 1x2x3 block on the right. Use only R, r, U and M turns.',
    path: '/second-block',
    lessons: [
      { id: 'four-turns', title: 'Five pieces, four turns' },
      { id: 'r-or-wide', title: 'R or r?' },
      { id: 'bottom-edge', title: 'The bottom-right edge' },
      { id: 'pairs', title: 'Put the pairs in' },
      { id: 'route', title: 'An easy way to build it' },
      { id: 'stuck-pieces', title: 'Stuck pieces' },
      { id: 'pair-first', title: 'Start with a pair', later: true },
      { id: 'lookahead', title: 'Find the next pair early', later: true },
      { id: 'from-first-block', title: 'From the First Block to the Second', later: true },
      { id: 'two-corner-rule', title: 'Fewer CMLL cases: the two-corner rule', later: true },
    ],
    pause: {
      title: 'New to Roux? You can stop here for now',
      text: 'You know enough to build the Second Block. Practise it, and then go to the corners. Come back later for the lessons below. They help you solve it without stopping.',
      later: 'To get faster',
    },
    tools: [
      { path: '/second-block/trainer', title: 'Second Block trainer', blurb: 'Practise at any level, or only the last pair.' },
    ],
  },
  {
    key: 'cmll',
    step: 3,
    title: 'CMLL',
    short: 'CMLL',
    color: 'var(--color-st-yellow)',
    summary: 'Solve the four top corners. Start with nine algorithms, and learn more later.',
    path: '/cmll',
    lessons: [
      { id: 'the-step', title: 'What this step does' },
      { id: 'reading-the-top', title: 'The eight patterns' },
      { id: 'two-look-twist', title: 'First look: twist the corners' },
      { id: 'two-look-place', title: 'Second look: place the corners' },
      { id: 'recognition', title: 'Recognise all 42 cases', later: true },
      { id: 'memory', title: 'Learn and remember them', later: true },
    ],
    pause: {
      title: 'New to Roux? You can stop here for now',
      text: 'With these nine algorithms you can solve the corners every time. Practise them, and then go to the last step. Come back later if you want to solve the corners with only one algorithm.',
      later: 'To get faster',
    },
    tools: [
      { path: '/cmll/cases', title: 'All 42 cases', blurb: 'Up to three algorithms for each case.' },
      { path: '/cmll/trainer', title: 'Corner trainer', blurb: 'Practise patterns, cases and algorithms, with a timer.' },
    ],
  },
  {
    key: 'lse',
    step: 4,
    title: 'Last Six Edges',
    short: 'LSE',
    color: 'var(--color-st-green)',
    summary: 'Finish the cube with only M and U turns.',
    path: '/last-six-edges',
    lessons: [
      { id: 'whats-left', title: 'What is left' },
      { id: 'turning-m', title: 'How to turn M' },
      { id: 'good-and-bad', title: 'Good and bad edges' },
      { id: 'orienting', title: 'Fix the bad edges' },
      { id: 'left-and-right', title: 'Left and right edges' },
      { id: 'last-four', title: 'The last four edges' },
      { id: 'joining', title: 'Do not stop between parts', later: true },
      { id: 'eolr', title: 'Two parts at once (EOLR)', later: true },
    ],
    pause: {
      title: 'You can solve the whole cube now',
      text: 'These are all the parts of a Roux solve. Practise them, and try some full solves. Come back later for the lessons below. They help you solve this step without stopping.',
      later: 'To get faster',
    },
    tools: [
      { path: '/last-six-edges/trainer', title: 'Last Six Edges trainer', blurb: 'Practise one part, or all three.' },
    ],
  },
  {
    key: 'solve',
    step: null,
    title: 'Full solves',
    short: 'Solve',
    color: 'var(--color-st-blue)',
    summary: 'Do all four steps together, and find out which one to practise.',
    path: null,
    lessons: [],
    tools: [
      { path: '/solve/example', title: 'Example solve', blurb: 'See how to solve any scramble, with explanations.' },
      { path: '/solve/guided', title: 'Guided solve', blurb: 'Solve on the screen and ask for help when you need it.' },
      { path: '/solve/timer', title: 'Timer', blurb: 'Time your real cube, and see how long each step takes.' },
      { path: '/solve/reconstruct', title: 'Check a solve', blurb: 'Enter your moves and see how many each step needed.' },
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

/** Every page of the course: one for each step, and one for each tool. */
export const COURSE_PAGES: { path: string; title: string; section: Section }[] = SECTIONS.flatMap((section) => [
  ...(section.path ? [{ path: section.path, title: section.title, section }] : []),
  ...section.tools.map(({ path, title }) => ({ path, title, section })),
])

/** The steps in the order in which people learn them, each with a page of lessons. */
export const STEPS = SECTIONS.filter((s): s is Section & { path: string } => s.path !== null)

export const lessonLink = (section: Section, id: string) => `${section.path}#${id}`

/**
 * Every lesson had a page of its own until January 2027. Its old address still
 * works, and it is also the name under which the browser remembers that the
 * lesson is done.
 */
export const oldLessonPath = (section: Section, id: string) => `${section.path}/${id}`

/** From an old address of a lesson to its place now. */
export const MOVED: Record<string, string> = Object.fromEntries(
  STEPS.flatMap((s) => s.lessons.map((l) => [oldLessonPath(s, l.id), lessonLink(s, l.id)])),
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

export const findPage = (path: string) => COURSE_PAGES.find((p) => p.path === path)

export function findLesson(id: string) {
  for (const section of STEPS) {
    const lesson = section.lessons.find((l) => l.id === id)
    if (lesson) return { section, lesson }
  }
  return null
}

const tool = (path: string) => {
  const page = findPage(path)!
  return { path, name: page.title, section: page.section }
}

/** What people come back for. */
export const PRACTISE = [
  '/first-block/trainer',
  '/second-block/trainer',
  '/cmll/trainer',
  '/last-six-edges/trainer',
  '/solve/guided',
  '/solve/timer',
].map(tool)

/** Pages that most people need only now and then. The menu keeps them folded away. */
export const MORE: { path: string; name: string }[] = [
  ...['/cmll/cases', '/solve/example', '/solve/reconstruct'].map(tool),
  { path: SHEET.path, name: SHEET.short },
  { path: METHODS_PAGE.path, name: METHODS_PAGE.short },
  { path: ABOUT.path, name: ABOUT.title },
]
