import { useEffect, useState } from 'react'
import { buildLseTables, type LseTables } from '../cube/lse'
import { loadPuzzle } from '../cube/puzzle'

let cached: Promise<LseTables> | null = null

/** All 184,320 last-six-edges positions. Built once, on first use, in under half a second. */
export function loadLse(): Promise<LseTables> {
  cached ??= loadPuzzle().then(
    (p) => new Promise((resolve) => setTimeout(() => resolve(buildLseTables(p.codeMove)), 30)),
  )
  return cached
}

export function useLse(): LseTables | null {
  const [tables, setTables] = useState<LseTables | null>(null)
  useEffect(() => {
    let alive = true
    loadLse().then((t) => {
      if (alive) setTables(t)
    })
    return () => {
      alive = false
    }
  }, [])
  return tables
}
