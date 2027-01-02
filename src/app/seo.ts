/**
 * What search engines and shared links show for each page. The build writes
 * it into the HTML of every page; in the browser only the title is updated.
 */
import { ABOUT, METHODS_PAGE, MOVED, SHEET, TUTORIAL, findPage } from './curriculum'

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
    'Kyoobix is a free course for the Roux method on the Rubik’s Cube. 38 short lessons, a 3D cube you can turn, and trainers for FB, SB, CMLL and LSE.',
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
  '/basics': {
    title: 'What is the Roux method? A guide for beginners',
    description: 'The Roux method in simple words: its four steps, how to read cube moves, what FB, SB, CMLL and LSE mean, and how it compares with CFOP.',
  },

  '/first-block': {
    title: 'Roux First Block (FB): how to build and plan it',
    description: 'Build the Roux First Block step by step: its five pieces, safe turns, pairs, an easy way for beginners, and how to plan it in inspection.',
  },
  '/first-block/trainer': {
    title: 'First Block trainer (FB) for Roux',
    description: 'Practise the Roux First Block at any level. Get a scramble, turn the 3D cube, follow the guide and see all the shortest solutions.',
  },

  '/second-block': {
    title: 'Roux Second Block (SB): a step-by-step guide',
    description: 'Build the Roux Second Block with only R, r, U and M turns: the bottom-right edge (DR), the pairs, stuck pieces and lookahead, on a 3D cube.',
  },
  '/second-block/trainer': {
    title: 'Second Block trainer (SB) for Roux',
    description: 'Practise the Roux Second Block at any level, or only the last pair. Turn a 3D cube and compare with the shortest solutions.',
  },

  '/cmll': {
    title: 'Roux CMLL: 2-look for beginners, then all 42 cases',
    description: 'Solve the four top corners in Roux. Start with 2-look CMLL and nine algorithms, then learn to recognise and remember all 42 cases.',
  },
  '/cmll/cases': {
    title: 'CMLL algorithms: all 42 cases',
    description: 'All 42 CMLL cases in one list, with pictures and up to three algorithms for each. Play any algorithm on a 3D cube.',
  },
  '/cmll/trainer': {
    title: 'CMLL trainer: patterns, cases and algorithms',
    description: 'Practise CMLL online: name the pattern, name the case, or solve the corners on a 3D cube. It times you and repeats what you miss.',
  },

  '/last-six-edges': {
    title: 'Roux LSE: EO, UL and UR edges, and EOLR',
    description: 'Finish the cube with only M and U turns. Learn edge orientation (EO), the left and right edges, the last four edges, and EOLR on a 3D cube.',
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
  return ALL_PATHS.find((p) => p === wanted) ?? (Object.hasOwn(MOVED, wanted) ? MOVED[wanted] : null)
}

/** For Cloudflare: where the old address of each lesson goes now. */
export const redirects = () =>
  Object.entries(MOVED)
    .map(([from, to]) => `${from} ${to} 301\n`)
    .join('')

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
    ...(page?.section.path && page.section.path !== path ? [{ name: page.section.title, item: SITE + page.section.path }] : []),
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
