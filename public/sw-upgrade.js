/*
 * Part of the service worker. Versions from before every page had its own
 * address answer "/cmll/trainer" with a page that cannot load its files. Someone
 * with such a version who opens a new link gets this version at once. Everyone
 * else is asked first, as usual.
 */
const openWindows = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true })
const onNewAddress = (client) => new URL(client.url).pathname !== '/'

async function hasOldVersion() {
  for (const name of await caches.keys()) {
    if (!name.includes('precache')) continue
    const files = await (await caches.open(name)).keys()
    if (files.some((f) => new URL(f.url).pathname === '/index.html')) return true
  }
  return false
}

let repair = false

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      if (!(await hasOldVersion())) return
      repair = (await openWindows()).some(onNewAddress)
      if (repair) await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  if (!repair) return
  event.waitUntil(
    (async () => {
      await self.clients.claim()
      // Not awaited: a page can only load again once this worker is active.
      for (const client of (await openWindows()).filter(onNewAddress)) client.navigate(client.url).catch(() => {})
    })(),
  )
})
