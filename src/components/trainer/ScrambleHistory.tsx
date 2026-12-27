import { useState } from 'react'
import { KEPT, type SavedScramble, type Scrambles } from '../../lib/scrambles'

const when = (iso: string) => {
  const d = new Date(iso)
  const today = new Date().toDateString() === d.toDateString()
  return today
    ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

/** The saved scrambles of a trainer, newest first. Picking one puts it back on the cube. */
export function ScrambleHistory({
  scrambles,
  label,
  onOpen,
  disabled = false,
}: {
  scrambles: Scrambles
  /** The settings of an entry in words. */
  label?: (entry: SavedScramble) => string
  onOpen: (entry: SavedScramble) => void
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const { list, current } = scrambles
  if (list.length === 0) return null
  return (
    <div className="mt-2">
      <button
        type="button"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className="tap text-[0.82rem] text-ink-3 underline underline-offset-2"
      >
        {open ? 'Hide earlier scrambles' : `Earlier scrambles (${list.length})`}
      </button>
      {open && !disabled && (
        <>
          <ol className="mt-2 max-h-[17rem] overflow-y-auto border-t border-line">
            {list.map((s) => {
              const facts = [label?.(s), s.result ?? (s.helped ? 'help used' : null)].filter(Boolean).join(', ')
              return (
                <li key={s.id} className="border-b border-line last:border-0">
                  <button
                    type="button"
                    aria-current={s.id === current || undefined}
                    onClick={() => {
                      setOpen(false)
                      onOpen(s)
                    }}
                    className={`grid w-full grid-cols-[1fr_auto] items-baseline gap-x-3 px-2 py-1.5 text-left hover:bg-paper ${
                      s.id === current ? 'bg-paper' : ''
                    }`}
                  >
                    <span className="min-w-0 font-mono text-[0.84rem] font-medium break-words">{s.scramble}</span>
                    <span className="text-[0.78rem] text-ink-3">{when(s.at)}</span>
                    {(facts || s.id === current) && (
                      <span className="col-span-2 text-[0.8rem] text-ink-3">
                        {s.id === current ? `On the cube now${facts ? ': ' : ''}` : ''}
                        {facts}
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ol>
          <p className="mt-2 text-[0.78rem] text-ink-3">
            The last {KEPT} are saved in this browser. A new one replaces the oldest.
          </p>
        </>
      )}
    </div>
  )
}
