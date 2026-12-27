import { useSyncExternalStore } from 'react'

// Asked for only when a component is shown: the tests and the build load components without a browser.
const query = () => window.matchMedia('(hover: none) and (pointer: coarse)')
const watch = (changed: () => void) => {
  const q = query()
  q.addEventListener('change', changed)
  return () => q.removeEventListener('change', changed)
}

/** True on phones and tablets: no mouse, and most likely no keyboard. */
export const useTouch = () => useSyncExternalStore(watch, () => query().matches, () => false)
