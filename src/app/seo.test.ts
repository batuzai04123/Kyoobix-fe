import { describe, expect, it } from 'vitest'
import { PAGES } from '../App'
import { ABOUT, ALL_PAGES } from './curriculum'
import { ALL_PATHS, PAGE_WORDS, headFor, pageTitle, sitemap } from './seo'

describe('words for search engines', () => {
  it('covers every page of the app, and nothing else', () => {
    const course = ALL_PAGES.map((p) => p.path)
    expect(Object.keys(PAGE_WORDS).sort()).toEqual([...course, ABOUT.path].sort())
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

  it('writes facts that can be read back', () => {
    for (const p of ALL_PATHS) {
      const blocks = [...headFor(p).matchAll(/ld\+json">(.*?)<\/script>/g)]
      expect(blocks.length, p).toBeGreaterThan(0)
      for (const [, json] of blocks) expect(() => JSON.parse(json)).not.toThrow()
    }
  })
})
