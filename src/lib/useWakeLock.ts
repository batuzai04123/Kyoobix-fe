import { useEffect } from 'react'

/** Keeps the screen of a phone on while `on` is true. Does nothing where that is not possible. */
export function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let over = false
    navigator.wakeLock.request('screen').then(
      (l) => {
        if (over) void l.release()
        else lock = l
      },
      () => {}, // Low battery, for example. The timer works without it.
    )
    return () => {
      over = true
      void lock?.release()
    }
  }, [on])
}
