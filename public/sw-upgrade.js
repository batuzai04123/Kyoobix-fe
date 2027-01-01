/*
 * Part of the service worker. A saved older version does not know every
 * address of this one:
 * - Versions from before every page had its own address answer "/cmll/trainer"
 *   with a page that cannot load its files.
 * - Versions from before a page was added say that this page does not exist.
 * Someone with such a version who opens such a link gets this version at once.
 * Everyone else is asked first, as usual.
 */

/** Added pages. Each has a store that exists as soon as a version that knows the page has been on. Pages that were added together share one. */
const NEW_PAGES = {
  '/roux-method-tutorial': 'knows-tutorial',
  '/roux-algorithms': 'knows-algorithms',
  '/rubiks-cube-methods': 'knows-methods',
  '/basics': 'knows-steps',
  '/first-block': 'knows-steps',
  '/second-block': 'knows-steps',
  '/cmll': 'knows-steps',
  '/last-six-edges': 'knows-steps',
}

const openWindows = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true })
const pathOf = (client) => new URL(client.url).pathname.replace(/\/+$/, '') || '/'

async function hasFirstVersion() {
  for (const name of await caches.keys()) {
    if (!name.includes('precache')) continue
    const files = await (await caches.open(name)).keys()
    if (files.some((f) => new URL(f.url).pathname === '/index.html')) return true
  }
  return false
}

/** Says which open pages the saved version cannot show. */
async function findBroken() {
  if (await hasFirstVersion()) return (client) => pathOf(client) !== '/'
  // On a first visit there is no saved version, and the page came from the website itself.
  if (!self.registration.active) return () => false
  const known = await caches.keys()
  return (client) => pathOf(client) in NEW_PAGES && !known.includes(NEW_PAGES[pathOf(client)])
}

let broken = null

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const isBroken = await findBroken()
      if (!(await openWindows()).some(isBroken)) return
      broken = isBroken
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const store of new Set(Object.values(NEW_PAGES))) await caches.open(store)
      if (!broken) return
      await self.clients.claim()
      // Not awaited: a page can only load again once this worker is active.
      for (const client of (await openWindows()).filter(broken)) client.navigate(client.url).catch(() => {})
    })(),
  )
})
