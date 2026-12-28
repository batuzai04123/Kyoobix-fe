/*
 * Part of the service worker. A saved older version does not know every
 * address of this one:
 * - Versions from before every page had its own address answer "/cmll/trainer"
 *   with a page that cannot load its files.
 * - Versions before the tutorial say that the tutorial does not exist.
 * Someone with such a version who opens such a link gets this version at once.
 * Everyone else is asked first, as usual.
 */
const NEW_PAGES = ['/roux-method-tutorial']
/** This store exists as soon as a version that knows NEW_PAGES has been on. */
const KNOWS_NEW_PAGES = 'knows-tutorial'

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
  if (self.registration.active && !(await caches.has(KNOWS_NEW_PAGES))) return (client) => NEW_PAGES.includes(pathOf(client))
  return () => false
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
      await caches.open(KNOWS_NEW_PAGES)
      if (!broken) return
      await self.clients.claim()
      // Not awaited: a page can only load again once this worker is active.
      for (const client of (await openWindows()).filter(broken)) client.navigate(client.url).catch(() => {})
    })(),
  )
})
