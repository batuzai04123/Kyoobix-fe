import { describe, expect, it } from 'vitest'
import { LESSONS } from '../pages/lessons'
import { renderPage } from '../entry-server'
import { COURSE_PAGES, MORE, PRACTISE, STEPS, TUTORIAL } from './curriculum'
import { ALL_PATHS } from './seo'

describe('the course list', () => {
  it('has a text for every lesson, and every lesson once', () => {
    const ids = STEPS.flatMap((s) => s.lessons.map((l) => l.id))
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.sort()).toEqual(Object.keys(LESSONS).sort())
  })

  it('has the lessons for later after the others, because the page has a line between them', () => {
    for (const s of STEPS) {
      const later = s.lessons.map((l) => l.later === true)
      expect(later, s.title).toEqual([...later].sort((a, b) => Number(a) - Number(b)))
      expect(later.includes(true), s.title).toBe(s.pause !== undefined)
    }
  })

  it('can reach every page from the menu', () => {
    const menu = ['/', TUTORIAL.path, ...STEPS.map((s) => s.path), ...PRACTISE.map((p) => p.path), ...MORE.map((p) => p.path)]
    expect([...menu].sort()).toEqual([...ALL_PATHS].sort())
    expect(COURSE_PAGES.every((p) => menu.includes(p.path))).toBe(true)
  })
})

describe('the pages as HTML', () => {
  const pages = new Map<string, Promise<string>>()
  const html = (path: string) => pages.get(path) ?? pages.set(path, renderPage(path)).get(path)!
  const idsIn = (text: string) => [...text.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])

  it('has each name for a place only once on a page', async () => {
    for (const path of ALL_PATHS) {
      const ids = idsIn(await html(path))
      expect(ids.filter((id, i) => ids.indexOf(id) !== i), path).toEqual([])
    }
  })

  it('has no link to a page or a place that does not exist', async () => {
    for (const path of ALL_PATHS) {
      for (const [, to] of (await html(path)).matchAll(/<a [^>]*href="([/#][^"]*)"/g)) {
        const [page, place] = to.split('#')
        if (/\.\w+$/.test(page)) continue
        expect(ALL_PATHS, `${path} links to ${to}`).toContain(page || path)
        if (place) expect(idsIn(await html(page || path)), `${path} links to ${to}`).toContain(place)
      }
    }
  })
})
