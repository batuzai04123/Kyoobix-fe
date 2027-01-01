import { describe, expect, it } from 'vitest'
import { PAGES } from '../App'
import { ABOUT, COURSE_PAGES, METHODS_PAGE, MOVED, SHEET, TUTORIAL } from './curriculum'
import { ALL_PATHS, PAGE_WORDS, SHARE_PICTURES, fromOldAddress, headFor, pageTitle, redirects, sitemap } from './seo'

describe('words for search engines', () => {
  it('covers every page of the app, and nothing else', () => {
    const course = COURSE_PAGES.map((p) => p.path)
    expect(Object.keys(PAGE_WORDS).sort()).toEqual([...course, ABOUT.path, TUTORIAL.path, SHEET.path, METHODS_PAGE.path].sort())
    expect(Object.keys(PAGES).map((p) => `/${p}`).sort()).toEqual([...course].sort())
  })

  it('has a different title and description for each page, short enough to be shown whole', () => {
    const heads = ALL_PATHS.map(headFor)
    const descriptions = heads.map((h) => h.match(/name="description" content="([^"]+)"/)![1])
    expect(new Set(ALL_PATHS.map(pageTitle)).size).toBe(ALL_PATHS.length)
    expect(new Set(descriptions).size).toBe(ALL_PATHS.length)
    for (const p of ALL_PATHS) expect(pageTitle(p).length, p).toBeLessThanOrEqual(65)
    for (const d of descriptions) {
      expect(d.length, d).toBeGreaterThan(70)
      expect(d.length, d).toBeLessThanOrEqual(160)
    }
  })

  it('gives each page its own address, and keeps unknown pages out of search results', () => {
    expect(headFor('/cmll/trainer')).toContain('rel="canonical" href="https://kyoobix.app/cmll/trainer"')
    expect(headFor('/nothing-here')).toContain('noindex')
    expect(sitemap().match(/<loc>/g)).toHaveLength(ALL_PATHS.length)
  })

  it('sends old links to their page, and never to another website', () => {
    for (const p of ALL_PATHS) expect(fromOldAddress(`#${p}`)).toBe(p)
    expect(fromOldAddress('#/cmll/trainer/')).toBe('/cmll/trainer')
    expect(fromOldAddress('#/first-block/inspection')).toBe('/first-block#inspection')
    for (const bad of ['', '#', '#/constructor', '#/__proto__', '#top', '#//example.com', '#/\\example.com', '#///example.com/cmll/trainer', '#/nothing-here', '#javascript:alert(1)']) {
      expect(fromOldAddress(bad), bad).toBeNull()
    }
  })

  it('sends the old address of every lesson to its place, and never away from a page that exists', () => {
    expect(Object.keys(MOVED)).toHaveLength(37)
    expect(redirects()).toContain('/first-block/inspection /first-block#inspection 301\n')
    expect(redirects().trim().split('\n')).toHaveLength(37)
    for (const [from, to] of Object.entries(MOVED)) {
      expect(ALL_PATHS, from).not.toContain(from)
      expect(ALL_PATHS, to).toContain(to.split('#')[0])
    }
  })

  it('says the name of the app once in every title', () => {
    for (const p of [...ALL_PATHS, '/nothing-here']) expect(pageTitle(p).match(/Kyoobix/g), p).toHaveLength(1)
    expect(headFor('/')).toContain('"@type":"WebSite","name":"Kyoobix"')
  })

  it('has a link picture on every page, and uses every link picture', () => {
    const used = ALL_PATHS.map((p) => headFor(p).match(/og:image" content="https:\/\/kyoobix\.app\/([^"]+)"/)![1])
    expect([...new Set(used)].sort()).toEqual([...SHARE_PICTURES].sort())
    expect(headFor('/')).toContain('/share-2.png"')
    expect(headFor(TUTORIAL.path)).toContain('/share-tutorial-1.png"')
  })

  it('writes facts that can be read back', () => {
    for (const p of ALL_PATHS) {
      const blocks = [...headFor(p).matchAll(/ld\+json">(.*?)<\/script>/g)]
      expect(blocks.length, p).toBeGreaterThan(0)
      for (const [, json] of blocks) expect(() => JSON.parse(json)).not.toThrow()
    }
  })
})
