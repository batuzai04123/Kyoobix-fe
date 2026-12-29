/**
 * Makes the algorithm sheet for people who want a file: opens the built page
 * /roux-algorithms in Chrome and prints it. Run it with "npm run pdf" after a
 * change to the sheet. A test says when the file is older than the sheet.
 */

import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const PDF = join(ROOT, 'public/kyoobix-roux-algorithms.pdf')
const MADE_FROM = join(ROOT, 'build/pdf.json')

/** The files that decide what is on the sheet. The test cannot read CSS, so after a change in sheet.css nothing reminds you. */
const SOURCES = [
  'src/pages/Sheet.tsx',
  'src/components/CornerDiagram.tsx',
  'src/components/EdgeDiagram.tsx',
  'src/components/EdgeCube.tsx',
  'src/components/BadEdgesMap.tsx',
  'src/content/cmll.ts',
  'src/content/cmllCases.ts',
  'src/content/sheetLse.ts',
  'src/content/badEdges.ts',
]

const hashOf = async (file) =>
  createHash('sha256')
    .update((await readFile(join(ROOT, file), 'utf8')).replace(/\r\n/g, '\n'))
    .digest('hex')

const CHROME = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
]

async function make() {
  const chrome = CHROME.find((path) => path && existsSync(path))
  if (!chrome) throw new Error('Chrome was not found. Put its path in the variable CHROME.')
  const { preview } = await import('vite')
  const server = await preview({ root: ROOT, preview: { port: 4790, strictPort: true }, logLevel: 'error' })
  const profile = await mkdtemp(join(tmpdir(), 'sheet-'))
  try {
    await promisify(execFile)(
      chrome,
      [
        '--headless',
        `--user-data-dir=${profile}`,
        '--no-first-run',
        '--no-pdf-header-footer',
        // Gives the page time to load the cube and draw the pictures.
        '--virtual-time-budget=15000',
        `--print-to-pdf=${PDF}`,
        'http://localhost:4790/roux-algorithms',
      ],
      { timeout: 60000 },
    )
  } finally {
    await server.close()
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
  const madeFrom = Object.fromEntries(await Promise.all(SOURCES.map(async (file) => [file, await hashOf(file)])))
  await writeFile(MADE_FROM, `${JSON.stringify(madeFrom, null, 2)}\n`)
  console.log(`${PDF}: ${Math.round((await readFile(PDF)).length / 1024)} kB`)
}

await make()
process.exit(0)
