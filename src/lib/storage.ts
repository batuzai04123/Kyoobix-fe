import { useCallback, useEffect, useState } from 'react'

const PREFIX = 'roux-trainer:'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

/** Objects are merged with the fallback so newly added settings get defaults. */
function merge<T>(fallback: T, stored: T): T {
  if (fallback && typeof fallback === 'object' && !Array.isArray(fallback) && stored && typeof stored === 'object') {
    return { ...fallback, ...stored }
  }
  return stored
}

/** useState that remembers its value in this browser. */
export function useStored<T>(key: string, fallback: T): [T, (next: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => merge(fallback, read(key, fallback)))

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next
        try {
          localStorage.setItem(PREFIX + key, JSON.stringify(resolved))
        } catch {
          // Private browsing or a full disk: keep working without saving.
        }
        window.dispatchEvent(new CustomEvent(PREFIX + key))
        return resolved
      })
    },
    [key],
  )

  // Keep several components that share a key in step.
  useEffect(() => {
    const sync = () => setValue(merge(fallback, read(key, fallback)))
    window.addEventListener(PREFIX + key, sync)
    return () => window.removeEventListener(PREFIX + key, sync)
    // fallback is a constant at every call site
  }, [key]) // oxlint-disable-line react-hooks/exhaustive-deps

  return [value, set]
}
