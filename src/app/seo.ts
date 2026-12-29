/**
 * What search engines and shared links show for each page. The build writes
 * it into the HTML of every page; in the browser only the title is updated.
 */
import { ABOUT, METHODS_PAGE, SHEET, TUTORIAL, findPage } from './curriculum'

export const SITE = 'https://kyoobix.app'
const NAME = 'Kyoobix'

interface Words {
  /** Up to about 50 letters: the name of the app is added, except on the home page. */
  title: string
  /** One or two sentences, up to about 155 letters. */
  description: string
}

const HOME: Words = {
  title: `${NAME}: Learn the Roux Method | Free Roux Trainer`,
  description:
    'Kyoobix is a free course for the Roux method on the Rubik’s Cube. 37 short lessons, a 3D cube you can turn, and trainers for FB, SB, CMLL and LSE.',
}

export const PAGE_WORDS: Record<string, Words> = {
  [SHEET.path]: {
    title: 'Roux algorithms PDF: CMLL and LSE cheat sheet',
    description:
      'Free PDF to print with the Roux method algorithms: 2-look CMLL for beginners, all 42 CMLL cases and the last six edges. Five pages with pictures.',
  },
  [TUTORIAL.path]: {
    title: 'Roux method tutorial: solve the Rubik’s Cube in 4 steps',
    description:
      'Learn the Roux method step by step on one page. A free beginner tutorial with a full example solve on a 3D cube and all nine algorithms.',
  },
  [METHODS_PAGE.path]: {
    title: 'Rubik’s Cube methods: CFOP vs Roux vs ZZ vs Petrus',
    description:
      'Compare the best-known 3x3 methods: the beginner method, CFOP, Roux, ZZ and Petrus. See the steps, moves and algorithms, and which one is easiest.',
  },
  '/basics/what-is-roux': {
    title: 'What is the Roux method? The four steps',
    description: 'Roux solves the Rubik’s Cube with two blocks, the top corners and the last six edges. See each of the four steps on a 3D cube.',
  },
  '/basics/why-roux': {
    title: 'Why learn the Roux method?',
    description: 'Roux needs fewer moves than most methods and has less to memorise. See what makes it different and who it is good for.',
  },
  '/basics/roux-vs-cfop': {
    title: 'Roux vs CFOP: which method should you learn?',
    description: 'Compare Roux and CFOP (Fridrich) side by side: the steps, the number of moves, the algorithms to learn, and who each method is good for.',
  },
  '/basics/pros-and-cons': {
    title: 'Roux method pros and cons',
    description: 'What is easy and what is hard in the Roux method, so you can decide if it is the right way for you to solve the cube.',
  },
  '/basics/terms': {
    title: 'Roux terms: FB, SB, CMLL, LSE and EO',
    description: 'Simple meanings for the words and short names that Roux solvers use, such as FB, SB, CMLL, LSE, EO and M slice.',
  },
  '/basics/notation': {
    title: 'Cube notation for Roux: R, r, U, M and more',
    description: 'Learn what every letter in a cube algorithm means, and try each move on a 3D cube. It includes the r and M turns that Roux uses.',
  },

  '/first-block/the-block': {
    title: 'Roux First Block: the five pieces',
    description: 'The First Block is a 1x2x3 block on the left side of the cube. Meet its five pieces and learn where each one goes.',
  },
  '/first-block/free-moves': {
    title: 'Which moves are safe in the First Block',
    description: 'See which pieces of the First Block each turn moves, and which turns you can use without breaking what you have built.',
  },
  '/first-block/shapes': {
    title: 'First Block shapes: pairs, squares and lines',
    description: 'Every Roux First Block is made from a few small shapes. Learn to see pairs, squares and lines on a 3D cube.',
  },
  '/first-block/beginner-route': {
    title: 'How to build the First Block for beginners',
    description: 'An easy way to build the Roux First Block: first the bottom edge, then a square, then the last pair. With examples you can play.',
  },
  '/first-block/joining-pieces': {
    title: 'How to join pieces in the First Block',
    description: 'Learn how to make a pair from an edge and a corner, and how to put it into the First Block without breaking other pieces.',
  },
  '/first-block/frameworks': {
    title: 'A First Block with fewer moves',
    description: 'Learn frameworks: positions a few moves from a finished First Block that you can always solve. Plan to reach one, then finish it.',
  },
  '/first-block/inspection': {
    title: 'First Block inspection: how to plan it',
    description: 'How to choose where to start your First Block in 15 seconds of inspection, by counting the turns that each pair needs.',
  },
  '/first-block/practice': {
    title: 'First Block practice plan',
    description: 'A practice plan for the Roux First Block with five stages. Each stage has a clear goal, so you know when to move on.',
  },
  '/first-block/trainer': {
    title: 'First Block trainer (FB) for Roux',
    description: 'Practise the Roux First Block at any level. Get a scramble, turn the 3D cube, follow the guide and see all the shortest solutions.',
  },

  '/second-block/four-turns': {
    title: 'Roux Second Block: five pieces, four turns',
    description: 'Build the Second Block with only R, r, U and M turns, so your First Block stays solved. See how it works on a 3D cube.',
  },
  '/second-block/r-or-wide': {
    title: 'R or r? Wide turns in the Second Block',
    description: 'R turns one layer and r turns two. Learn when to use each one in the Roux Second Block, and what happens to the middle pieces.',
  },
  '/second-block/bottom-edge': {
    title: 'The DR edge in the Second Block',
    description: 'How to solve the bottom-right edge (DR) of the Roux Second Block. One idea works for all 17 positions.',
  },
  '/second-block/pairs': {
    title: 'How to solve Second Block pairs',
    description: 'Open the slot, move the pair, close the slot. Learn how to put corner and edge pairs into the Roux Second Block.',
  },
  '/second-block/route': {
    title: 'How to build the Second Block for beginners',
    description: 'An easy way to build the Roux Second Block: the bottom edge first, then one pair, then the other pair. With examples you can play.',
  },
  '/second-block/pair-first': {
    title: 'Second Block: start with a pair',
    description: 'Sometimes it is faster to make a pair first and solve the bottom-right edge later. Learn when to do it in the Second Block.',
  },
  '/second-block/stuck-pieces': {
    title: 'Stuck pieces in the Second Block',
    description: 'A piece is in the wrong slot? Learn how to take it out and join the pair at the same time in the Roux Second Block.',
  },
  '/second-block/lookahead': {
    title: 'Second Block lookahead for Roux',
    description: 'Find your next pair while you are still turning. Learn where to look during the Second Block, so you do not have to stop.',
  },
  '/second-block/from-first-block': {
    title: 'From the First Block to the Second Block',
    description: 'How to continue from the First Block to the Second Block without stopping, and what to look for before the first one is done.',
  },
  '/second-block/trainer': {
    title: 'Second Block trainer (SB) for Roux',
    description: 'Practise the Roux Second Block at any level, or only the last pair. Turn a 3D cube and compare with the shortest solutions.',
  },

  '/cmll/the-step': {
    title: 'What is CMLL? The Roux corner step',
    description: 'CMLL solves the four top corners after your two blocks. Learn what the step does, and the two ways to do it: two looks or one look.',
  },
  '/cmll/reading-the-top': {
    title: 'The eight CMLL patterns',
    description: 'Learn to recognise the eight CMLL patterns by the yellow stickers on the top corners, such as Sune, H, Pi, T, U and L.',
  },
  '/cmll/two-look-twist': {
    title: '2-look CMLL: twist the corners',
    description: 'The first look of 2-look CMLL turns all four top corners the right way up. You need only seven algorithms, shown on a 3D cube.',
  },
  '/cmll/two-look-place': {
    title: '2-look CMLL: place the corners',
    description: 'The second look of 2-look CMLL moves the top corners to the right places. You need only two algorithms, shown on a 3D cube.',
  },
  '/cmll/recognition': {
    title: 'CMLL recognition: tell all 42 cases apart',
    description: 'How to recognise every CMLL case fast. After you know the pattern, you only need to compare three stickers.',
  },
  '/cmll/memory': {
    title: 'How to learn all 42 CMLL algorithms',
    description: 'Which CMLL cases to learn first, how to remember the algorithms, and how to keep them in your memory.',
  },
  '/cmll/cases': {
    title: 'CMLL algorithms: all 42 cases',
    description: 'All 42 CMLL cases in one list, with pictures and up to three algorithms for each. Play any algorithm on a 3D cube.',
  },
  '/cmll/trainer': {
    title: 'CMLL trainer: patterns, cases and algorithms',
    description: 'Practise CMLL online: name the pattern, name the case, or solve the corners on a 3D cube. It times you and repeats what you miss.',
  },

  '/last-six-edges/whats-left': {
    title: 'What is LSE? The last six edges in Roux',
    description: 'After the corners, only six edges are left. Learn the three parts of LSE, the last step of the Roux method.',
  },
  '/last-six-edges/turning-m': {
    title: 'How to turn the M slice',
    description: 'Where to put your fingers for fast M turns, with four exercises. Good M turns make the whole last step of Roux easier.',
  },
  '/last-six-edges/good-and-bad': {
    title: 'Good and bad edges in LSE',
    description: 'How to see which edges are bad in the last six edges. This is the first thing to check in the last step of Roux.',
  },
  '/last-six-edges/orienting': {
    title: 'Edge orientation (EO) in LSE',
    description: 'Fix all the bad edges with M and U turns. Learn the arrow, a shape with a three-move solution, and how to reach it.',
  },
  '/last-six-edges/left-and-right': {
    title: 'Solve the UL and UR edges in LSE',
    description: 'How to solve the left and right edges (UL and UR) in the last six edges: bring both down, then both up.',
  },
  '/last-six-edges/last-four': {
    title: 'LSE: the last four edges',
    description: 'Finish the middle slice with M and U turns. See the few positions that are possible and how to solve each one.',
  },
  '/last-six-edges/joining': {
    title: 'A faster LSE without stops',
    description: 'How to go from one part of the last six edges to the next without stopping, so your Roux solves become faster.',
  },
  '/last-six-edges/eolr': {
    title: 'What is EOLR? Two parts of LSE at once',
    description: 'EOLR fixes the bad edges and gets the left and right edges ready at the same time. Learn how it works and when to try it.',
  },
  '/last-six-edges/trainer': {
    title: 'LSE trainer: last six edges for Roux',
    description: 'Practise the last six edges with only M and U turns. Train one part or all three, and see every shortest solution.',
  },

  '/solve/example': {
    title: 'Roux example solve with explanations',
    description: 'Watch a full Roux solve for any scramble. Every step is explained, and you can play each move on a 3D cube.',
  },
  '/solve/guided': {
    title: 'Guided Roux solve on a 3D cube',
    description: 'Solve a full cube with the Roux method on your screen. The colours follow the step you are on, and you can ask for help.',
  },
  '/solve/timer': {
    title: 'Roux timer with a split for each step',
    description: 'Time solves on your real cube and see how long FB, SB, CMLL and LSE take. With scrambles, inspection and averages.',
  },
  '/solve/reconstruct': {
    title: 'Check your Roux solve, step by step',
    description: 'Enter a scramble and your moves to see where each Roux step ends, and how many moves it took.',
  },

  [ABOUT.path]: {
    title: ABOUT.title,
    description: 'Who made Kyoobix, and the people and projects whose work it uses: Gilles Roux, Onionhoney, SpeedCubeDB and cubing.js.',
  },
}

/** Every page that search engines should list. */
export const ALL_PATHS = ['/', ...Object.keys(PAGE_WORDS)]

const wordsFor = (path: string): Words | undefined => (path === '/' ? HOME : PAGE_WORDS[path])

/** "/cmll/trainer/" and "/cmll/trainer" are the same page. */
export const cleanPath = (path: string) => path.replace(/\/+$/, '') || '/'

/**
 * Addresses used to look like "/#/cmll/trainer". Gives the page that such a
 * link means, and only ever a page of this app: anybody can write a link.
 */
export function fromOldAddress(hash: string): string | null {
  if (!hash.startsWith('#/')) return null
  const wanted = cleanPath(hash.slice(1))
  return ALL_PATHS.find((p) => p === wanted) ?? null
}

interface SharePicture {
  file: string
  /** What is in the picture, for people who cannot see it. */
  alt: string
}

/**
 * The pictures that show when somebody shares a link. Other websites keep their
 * own copy of them, so a changed picture needs a new file name. "npm run share"
 * makes them, except the first one.
 */
const MAIN_PICTURE: SharePicture = {
  file: 'share-2.png',
  alt: 'A cube with both blocks and the top corners solved, and the words: Learn the Roux method',
}
const OWN_PICTURES: Record<string, SharePicture> = {
  [TUTORIAL.path]: { file: 'share-tutorial-1.png', alt: 'The cube after each of the four steps, and the words: Roux method tutorial' },
  [SHEET.path]: { file: 'share-algorithms-1.png', alt: 'A page of the algorithm sheet, and the words: Roux algorithms to print' },
  [METHODS_PAGE.path]: { file: 'share-methods-1.png', alt: 'Four half-solved cubes, and the words: Roux, CFOP, ZZ or Petrus?' },
  '/cmll/cases': { file: 'share-cmll-1.png', alt: 'Nine pictures of top corners, and the words: All 42 CMLL cases' },
}
export const SHARE_PICTURES = [MAIN_PICTURE, ...Object.values(OWN_PICTURES)].map((p) => p.file)

/** The text in the browser tab, in bookmarks and in search results. */
export function pageTitle(path: string): string {
  const words = wordsFor(cleanPath(path))
  // The title of the home page starts with the name already.
  if (words === HOME) return HOME.title
  return words ? `${words.title} | ${NAME}` : `Page not found | ${NAME}`
}

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Facts for search engines, in the schema.org form that they read. */
function facts(path: string, words: Words): object[] {
  if (path === '/') {
    return [
      { '@context': 'https://schema.org', '@type': 'WebSite', name: NAME, alternateName: ['Kyoobix Roux Trainer', 'kyoobix.app'], url: `${SITE}/` },
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: NAME,
        url: `${SITE}/`,
        description: words.description,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        inLanguage: 'en',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        author: { '@type': 'Person', name: 'Nat M' },
      },
    ]
  }
  const page = findPage(path)
  const trail = [
    { name: NAME, item: `${SITE}/` },
    // The parts of the course have no page of their own: their first lesson stands for them.
    ...(page && page.section.pages[0].path !== path ? [{ name: page.section.title, item: SITE + page.section.pages[0].path }] : []),
    { name: page?.title ?? words.title, item: SITE + path },
  ]
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, ...t })),
    },
  ]
}

/** The part of <head> that differs from page to page. */
export function headFor(path: string): string {
  const words = wordsFor(path)
  const title = escape(pageTitle(path))
  if (!words) return `<title>${title}</title>\n    <meta name="robots" content="noindex" />`
  const description = escape(words.description)
  const url = path === '/' ? `${SITE}/` : SITE + path
  const picture = OWN_PICTURES[path] ?? MAIN_PICTURE
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${NAME}" />`,
    `<meta property="og:title" content="${escape(words.title)}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${SITE}/${picture.file}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escape(picture.alt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...facts(path, words).map((f) => `<script type="application/ld+json">${JSON.stringify(f).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ')
}

export const sitemap = () =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ALL_PATHS.map(
    (p) => `  <url><loc>${SITE}${p}</loc></url>`,
  ).join('\n')}\n</urlset>\n`
