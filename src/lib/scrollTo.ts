/** How long a page may still grow after it is opened: charts and pictures come a little later than the text. */
const SETTLE_MS = 2500

/**
 * Goes to a place, and goes there again while the things above it get their
 * size. Stops as soon as the reader scrolls, or with the function it gives back.
 */
function hold(go: () => void): () => void {
  go()
  const watch = new ResizeObserver(go)
  watch.observe(document.body)
  const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
  const stop = () => {
    watch.disconnect()
    window.clearTimeout(timer)
    for (const e of events) window.removeEventListener(e, stop)
  }
  const timer = window.setTimeout(stop, SETTLE_MS)
  for (const e of events) window.addEventListener(e, stop, { passive: true })
  return stop
}

/** Brings a part of the page to the top of the screen. Gives null when there is no such part. */
export function scrollToPart(id: string): (() => void) | null {
  const part = id ? document.getElementById(id) : null
  return part && hold(() => part.scrollIntoView({ block: 'start' }))
}

/** Goes back to a place where the reader was before. */
export const scrollToPlace = (y: number) => hold(() => window.scrollTo(0, y))

const KEPT = 'roux-trainer:place'

/** Notes where the reader is, for a reload of this tab. */
export function keepPlace(address: string) {
  try {
    sessionStorage.setItem(KEPT, JSON.stringify({ address, y: window.scrollY }))
  } catch {
    // Storage is turned off: the page then starts at the top.
  }
}

/** The place noted before a reload, or null when the page was opened in another way. */
export function keptPlace(address: string): number | null {
  try {
    const [opened] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    if (opened?.type !== 'reload') return null
    const kept = JSON.parse(sessionStorage.getItem(KEPT) ?? 'null') as { address: string; y: number } | null
    return kept?.address === address ? kept.y : null
  } catch {
    return null
  }
}
