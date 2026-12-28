import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** A small stand-in for the browser, on a given website. */
function browser(hostname: string) {
  const scripts: string[] = []
  const cookies: string[] = []
  const page: Record<string, unknown> = { location: { hostname } }
  vi.stubGlobal('window', page)
  vi.stubGlobal('document', {
    createElement: () => ({}),
    head: { append: (s: { src: string }) => scripts.push(s.src) },
    set cookie(text: string) {
      cookies.push(text)
    },
  })
  return { page, scripts, cookies }
}

/** A fresh copy each time: it remembers that Google's code is loaded. */
const load = async () => (await import('./analytics')).applyVisitAnswer

describe('counting visits', () => {
  beforeEach(() => vi.resetModules())
  afterEach(() => vi.unstubAllGlobals())

  it('loads nothing from Google before a yes', async () => {
    const { page, scripts } = browser('kyoobix.app')
    const answer = await load()
    answer(null)
    answer('no')
    expect(scripts).toEqual([])
    expect(page.dataLayer).toBeUndefined()
  })

  it('loads the tag once after a yes, without permission for ads', async () => {
    const { page, scripts } = browser('kyoobix.app')
    const answer = await load()
    answer('yes')
    answer('yes')
    expect(scripts).toEqual(['https://www.googletagmanager.com/gtm.js?id=GTM-KC2FD7XM'])
    const [consent] = (page.dataLayer as ArrayLike<unknown>[]).map((words) => Array.from(words))
    expect(consent).toEqual([
      'consent',
      'default',
      { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' },
    ])
  })

  it('stops and removes the cookies when a yes becomes a no', async () => {
    const { page, cookies } = browser('kyoobix.app')
    const answer = await load()
    answer('yes')
    answer('no')
    expect(page['ga-disable-G-KQRY52VDV5']).toBe(true)
    expect(cookies.map((c) => c.split('=')[0])).toEqual(['_ga', '_ga_KQRY52VDV5'])
    answer('yes')
    expect(page['ga-disable-G-KQRY52VDV5']).toBe(false)
  })

  it('does nothing on any other website', async () => {
    for (const host of ['localhost', 'example.com', 'kyoobix.app.example.com']) {
      const { scripts } = browser(host)
      ;(await load())('yes')
      expect(scripts, host).toEqual([])
    }
  })
})
