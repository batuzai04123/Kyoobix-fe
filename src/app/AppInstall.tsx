import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'

/** Chrome's own event; not in the standard types. */
interface InstallEvent extends Event {
  prompt: () => Promise<unknown>
}

let waiting: InstallEvent | null = null
const heard = new Set<() => void>()
const tell = (e: InstallEvent | null) => {
  waiting = e
  heard.forEach((f) => f())
}
/** False while the build turns the pages into HTML. */
const inBrowser = typeof window !== 'undefined'
if (inBrowser) {
  // The browser sends this once, often before the menu has been opened.
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    tell(e as InstallEvent)
  })
  window.addEventListener('appinstalled', () => tell(null))
}

const installed = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
/** iPhones and iPads have no install button for websites; an iPad says it is a Mac. */
const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1)

/** An offer to put the app on the home screen, where that is possible. */
export function InstallApp() {
  const [event, setEvent] = useState(waiting)
  useEffect(() => {
    const update = () => setEvent(waiting)
    heard.add(update)
    return () => void heard.delete(update)
  }, [])
  if (!inBrowser || installed() || (!event && !isApple)) return null
  return (
    <div className="mx-3 rounded-lg border border-line bg-white p-3 text-[0.86rem] text-ink-2">
      <p className="font-semibold text-ink">Use it as an app</p>
      {event ? (
        <>
          <p className="mt-1">It opens from your home screen and also works without internet.</p>
          <button
            type="button"
            className="btn btn-primary mt-2.5"
            onClick={() => {
              void event.prompt()
              tell(null)
            }}
          >
            Install app
          </button>
        </>
      ) : (
        <p className="mt-1">
          Open this page in Safari. Press the <strong>Share</strong> button, and then <strong>Add to Home Screen</strong>. The app
          also works without internet.
        </p>
      )}
    </div>
  )
}

/** A new version waits until the reader agrees, so that a solve is never cut off. */
export function UpdateNotice() {
  const {
    needRefresh: [ready, setReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // An installed app can stay open for days: look for a new version when it is opened again.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && navigator.onLine) registration?.update().catch(() => {})
      })
    },
  })
  if (!ready) return null
  const update = async () => {
    // The library itself does not reload on somebody's very first visit.
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true })
    const registration = await navigator.serviceWorker.getRegistration()
    if (registration?.waiting) void updateServiceWorker(true)
    // The new version is already on, for example because another tab was updated or closed. This page only has to load again.
    else window.location.reload()
  }
  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-[26rem] flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border-[1.5px] border-ink bg-white p-3 text-[0.9rem] shadow-lg"
    >
      <span className="grow">A new version is ready.</span>
      <button type="button" className="btn btn-quiet" onClick={() => setReady(false)}>
        Later
      </button>
      <button type="button" className="btn btn-primary" onClick={() => void update()}>
        Update
      </button>
    </div>
  )
}
