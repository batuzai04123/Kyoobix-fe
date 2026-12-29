/**
 * Makes the files of the algorithm sheet from the built page /roux-algorithms:
 * the PDF, and the pictures that people can save. Run it with "npm run pdf"
 * after a change to the sheet. A test says when the files are older than the sheet.
 */

import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { ROOT, SITE, withCamera, withSite } from './chrome.mjs'

const PDF = join(ROOT, 'public/kyoobix-roux-algorithms.pdf')
const PICTURES = join(ROOT, 'public/pictures')
const MADE_FROM = join(ROOT, 'build/pdf.json')
/** The page needs the size of each picture, so that the text does not jump when it arrives. */
const SIZES = join(ROOT, 'src/content/sheetPictures.json')

/** The files that decide what is on the sheet. The test cannot read CSS, so after a change in sheet.css nothing reminds you. */
const SOURCES = [
  'src/pages/Sheet.tsx',
  'src/components/CornerDiagram.tsx',
  'src/components/EdgeDiagram.tsx',
  'src/components/EdgeCube.tsx',
  'src/components/IsoCube.tsx',
  'src/components/BadEdgesMap.tsx',
  'src/cube/isoView.ts',
  'src/content/cmll.ts',
  'src/content/cmllCases.ts',
  'src/content/sheetLse.ts',
  'src/content/badEdges.ts',
]

/** sheets: the pages of the sheet that are in the picture. */
const FROM_SHEET = [
  { name: 'beginner', file: 'roux-algorithms-for-beginners.png', title: 'Roux algorithms for beginners', sheets: [0], width: 860 },
  { name: 'cmll', file: 'cmll-algorithms.png', title: 'CMLL algorithms: all 42 cases', sheets: [1, 2], width: 1160 },
  { name: 'edges', file: 'roux-bad-edges-eo.png', title: 'Roux last six edges: fix the bad edges (EO)', sheets: [3], width: 900 },
]

/** Runs inside the page: puts parts of the sheet together on one white card. */
function drawSheet({ title, sheets, width }) {
  const papers = [...document.querySelectorAll('.sheet')]
  const card = document.createElement('div')
  card.style.cssText = `width:${width}px;padding:32px;background:#fff`
  const head = document.createElement('h2')
  head.className = 'border-b-2 border-ink pb-1.5 text-[1.6rem] font-bold'
  head.textContent = title
  card.append(head)
  for (const n of sheets) {
    // Without the title and the page number of the paper.
    card.append(...[...papers[n].children].slice(1, -1).map((part) => part.cloneNode(true)))
  }
  // A picture stands alone, so it has no page 4 to look at.
  for (const words of card.querySelectorAll('.other-pages')) words.remove()
  const foot = document.createElement('p')
  foot.style.cssText = 'margin-top:28px;display:flex;justify-content:space-between'
  foot.className = 'text-[0.92rem] text-ink-2'
  foot.innerHTML = '<strong class="text-ink">kyoobix.app</strong><span>Free lessons and trainers for the Roux method</span>'
  card.append(foot)
  return card
}

const hashOf = async (file) =>
  createHash('sha256')
    .update((await readFile(join(ROOT, file), 'utf8')).replace(/\r\n/g, '\n'))
    .digest('hex')

const json = (value) => `${JSON.stringify(value, null, 2)}\n`

await withSite(async (site) => {
  await promisify(execFile)(
    site.chrome,
    [
      '--headless',
      `--user-data-dir=${join(site.profile, 'printer')}`,
      '--no-first-run',
      '--no-pdf-header-footer',
      // Gives the page time to load the cube and draw the pictures.
      '--virtual-time-budget=15000',
      `--print-to-pdf=${PDF}`,
      `${SITE}/roux-algorithms`,
    ],
    { timeout: 60000 },
  )
  console.log(`${PDF}: ${Math.round((await readFile(PDF)).length / 1024)} kB`)

  await mkdir(PICTURES, { recursive: true })
  const sizes = await withCamera(site, async (take) => {
    const made = {}
    for (const { name, file, ...options } of FROM_SHEET) {
      const size = await take({ path: '/roux-algorithms', ready: '[data-ready]', width: 1240, scale: 1.5, draw: drawSheet, options, file: join(PICTURES, file) })
      made[name] = { src: `/pictures/${file}`, ...size }
    }
    return made
  })
  await writeFile(SIZES, json(sizes))
})
await writeFile(MADE_FROM, json(Object.fromEntries(await Promise.all(SOURCES.map(async (file) => [file, await hashOf(file)])))))
process.exit(0)
