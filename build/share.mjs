/**
 * Makes the pictures that show when somebody shares a link to a page. Run it
 * with "npm run share". Other websites keep their own copy of these pictures,
 * so give a changed picture a new number: first here, then make it, and then
 * write the new name in src/app/seo.ts (the build stops if the file is missing).
 */

import { join } from 'node:path'
import { ROOT, withCamera, withSite } from './chrome.mjs'

/** art: how the pictures from the page are used. pick: which pictures, as CSS selectors. */
const CARDS = [
  {
    file: 'share-tutorial-1.png',
    path: '/rubiks-cube-methods',
    ready: '#roux',
    title: 'Roux method tutorial',
    text: 'Solve the Rubik’s Cube in 4 steps, on one page',
    art: 'cubes',
    pick: [1, 2, 3, 4].map((n) => [`#roux + figure li:nth-child(${n}) svg`, `Step ${n}`]),
  },
  {
    file: 'share-methods-1.png',
    path: '/rubiks-cube-methods',
    ready: '#roux',
    title: 'Roux, CFOP, ZZ or Petrus?',
    text: 'Compare the best-known ways to solve the cube',
    art: 'cubes',
    pick: [
      ['#roux + figure li:nth-child(2) svg', 'Roux'],
      ['#cfop + figure li:nth-child(3) svg', 'CFOP'],
      ['#zz + figure li:nth-child(1) svg', 'ZZ'],
      ['#petrus + figure li:nth-child(1) svg', 'Petrus'],
    ],
  },
  {
    file: 'share-algorithms-1.png',
    path: '/roux-algorithms',
    ready: '[data-ready]',
    title: 'Roux algorithms to print',
    text: 'Free PDF: CMLL and the last six edges',
    art: 'paper',
    pick: [['.sheet', '']],
  },
  {
    file: 'share-cmll-1.png',
    path: '/roux-algorithms',
    ready: '[data-ready]',
    title: 'All 42 CMLL cases',
    text: 'Pictures and algorithms for every case',
    art: 'cases',
    pick: ['.sheet:nth-of-type(2) li:nth-child(1) svg', '.sheet:nth-of-type(2) li:nth-child(2) svg', '.sheet:nth-of-type(3) li:nth-child(1) svg'].map((s) => [s, '']),
  },
]

/** Runs inside the page: the words on the left, and pictures from the page on the right. */
function drawCard({ title, text, art, pick }) {
  const make = (css, ...inside) => {
    const box = document.createElement('div')
    box.style.cssText = css
    box.append(...inside)
    return box
  }
  const copies = pick.flatMap(([which, name]) => {
    const all = [...document.querySelectorAll(which)]
    if (!all.length) throw new Error(`Nothing to draw for ${which}`)
    return (art === 'cases' ? all : all.slice(0, 1)).map((one) => ({ one: one.cloneNode(true), name }))
  })
  let right
  if (art === 'cubes') {
    right = make(
      'display:grid;grid-template-columns:1fr 1fr;gap:18px 34px;justify-items:center',
      ...copies.map(({ one, name }) => {
        one.setAttribute('class', '')
        one.style.cssText = 'height:212px;width:185px'
        return make('text-align:center;font-size:26px;font-weight:600;color:#fff', one, make('margin-top:6px', name))
      }),
    )
  } else if (art === 'cases') {
    right = make(
      'display:grid;grid-template-columns:repeat(3,150px);gap:20px',
      ...copies.slice(0, 9).map(({ one }) => {
        one.setAttribute('class', '')
        one.style.cssText = 'width:100%;height:100%'
        return make('width:150px;height:150px;padding:12px;border-radius:16px;background:#fff', one)
      }),
    )
  } else {
    const [{ one }] = copies
    one.style.cssText = 'width:820px;margin:0;padding:34px;border:0;border-radius:14px;transform:rotate(5deg) scale(0.66);transform-origin:0 0'
    // The paper is longer than the card and goes on below it.
    right = make('width:500px;height:630px;margin-top:150px;margin-left:12px', one)
  }
  const left = make(
    'width:560px;flex:none;color:#fff',
    make('font-size:74px;line-height:1.12;font-weight:700;letter-spacing:-0.01em;text-wrap:balance', title),
    make('margin-top:32px;font-size:33px;line-height:1.45;color:#c3cbe0;text-wrap:balance', text),
    make('margin-top:32px;font-size:35px;font-weight:700;color:#f1c81b', 'kyoobix.app'),
  )
  return make(
    'position:relative;width:1200px;height:630px;overflow:hidden;box-sizing:border-box;padding:0 70px;display:flex;align-items:center;justify-content:space-between;background:#18233b',
    left,
    right,
  )
}

await withSite((site) =>
  withCamera(site, async (take) => {
    for (const { file, path, ready, ...options } of CARDS) {
      await take({ path, ready, width: 1200, scale: 1, draw: drawCard, options, file: join(ROOT, 'public', file) })
    }
  }),
)
process.exit(0)
