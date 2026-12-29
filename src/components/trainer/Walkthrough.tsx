import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { moveWords } from '../../cube/moveWords'
import type { MoveStr } from '../../cube/moves'
import { waitAfter } from '../../lib/cubeSpeed'
import { until, type Followed, type Path } from '../../lib/follow'
import { isTypingTarget } from '../../lib/keys'
import type { Session } from '../../lib/useSession'

export interface WalkPart {
  moves: readonly MoveStr[]
  note: string
}

const ICON = {
  first: 'M5 4h2.4v16H5zM20 4v16L8.6 12z',
  back: 'M17.5 4v16L6 12z',
  play: 'M7 4v16l12.5-8z',
  pause: 'M6 4h4.2v16H6zM13.8 4H18v16h-4.2z',
  next: 'M6.5 4v16L18 12z',
  last: 'M16.6 4H19v16h-2.4zM4 4v16l11.4-8z',
}

function Control({
  icon,
  children,
  label,
  strong = false,
  disabled,
  onClick,
}: {
  icon: keyof typeof ICON
  children: string
  /** What it does, in full, for people who cannot see the picture. */
  label: string
  strong?: boolean
  disabled: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`btn ${strong ? 'btn-primary' : 'btn-quiet'} min-h-14 flex-col !gap-1 !px-1 !py-1.5 !text-[0.78rem] whitespace-nowrap`}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
        <path d={ICON[icon]} />
      </svg>
      {children}
    </button>
  )
}

/**
 * A few groups of moves that the reader walks through at their own pace: one
 * move or one part at a time, forward and back. The next turn is also given
 * in plain words. It follows along when the reader turns the cube by hand.
 */
export function Walkthrough({
  parts,
  path,
  followed: { made, half },
  session,
  finished,
}: {
  parts: readonly WalkPart[]
  path: Path
  followed: Followed
  session: Session
  /** Shown when all moves are made. */
  finished: ReactNode
}) {
  const { moves, playing, goTo, play, pause } = session
  const total = path.solution.length
  const ends = parts.map((_, i) => parts.slice(0, i + 1).reduce((n, p) => n + p.moves.length, 0))
  const startOf = (part: number) => ends[part - 1] ?? 0
  const lost = made === null
  const at = made ?? 0
  /** The part that the next move is in. */
  const part = Math.min(ends.filter((e) => e <= at).length, parts.length - 1)

  /** `made` when the cube last stood still. While a layer turns, the words are still about that turn. */
  const [still, setStill] = useState(at)
  const pace = session.pace ?? 300
  useEffect(() => {
    const id = window.setTimeout(() => setStill(at), at === still + 1 ? waitAfter(path.solution[at - 1], pace) : 0)
    return () => window.clearTimeout(id)
  }, [at, still, path, pace])
  const turning = at === still + 1
  const shown = turning ? at - 1 : at
  const shownPart = Math.min(ends.filter((e) => e <= shown).length, parts.length - 1)
  const move = (!turning && half) || path.solution[shown]

  const forward = useCallback(() => {
    const next = half ?? path.solution[at]
    if (next && !lost) goTo([...moves, next], true)
  }, [half, path, at, lost, goTo, moves])
  const back = useCallback(() => {
    if (!lost && (at > 0 || half)) goTo(until(path, half ? at : at - 1), true)
  }, [half, path, at, lost, goTo])
  const jump = (n: number) => goTo(until(path, n))
  const playTo = (end: number) => play([...(half ? [half] : []), ...path.solution.slice(half ? at + 1 : at, end)])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || isTypingTarget(e.target)) return
      if (e.key === 'ArrowRight') forward()
      else if (e.key === 'ArrowLeft') back()
      // People press the space bar to pause. Without this it would start a new scramble.
      else if ((e.key === ' ' || e.key === 'Enter') && playing && !(e.target instanceof HTMLButtonElement)) pause()
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    // Before the keys that turn the cube.
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [forward, back, playing, pause])

  if (lost)
    return (
      <p className="mt-3 rounded-lg border border-line bg-paper px-3 py-2.5 text-[0.92rem]">
        Your last turn is not part of these moves. That is okay. Press Undo to go back, or ask for help again from here.
      </p>
    )

  const done = shown >= total
  const several = parts.length > 1
  return (
    <div className="mt-3 flex flex-col gap-2">
      <div className="rounded-lg border-[1.5px] border-ink p-3">
        <div className="flex items-baseline justify-between gap-3 text-[0.82rem] text-ink-3">
          <span>
            {several && `Part ${shownPart + 1} of ${parts.length}, `}
            {several ? 'move' : 'Move'} {Math.min(shown + 1, total)} of {total}
          </span>
          {several && (
            <button
              type="button"
              className={`tap underline underline-offset-2 ${playing || part === parts.length - 1 ? 'invisible' : ''}`}
              onClick={() => playTo(total)}
            >
              Play all parts
            </button>
          )}
        </div>
        {/* Always the same height, so that the buttons below stay under the finger. */}
        <div className="mt-1.5 flex min-h-[3.9rem] items-center gap-3" aria-live={playing ? 'off' : 'polite'}>
          {done ? (
            <p className="text-[0.95rem] leading-snug">{finished}</p>
          ) : (
            <>
              <span className="alg min-w-[2.6rem] text-center !text-[1.35rem]">{move}</span>
              <p className="text-[0.95rem] leading-snug">{moveWords(move)}</p>
            </>
          )}
        </div>
        <div className="mt-2 grid grid-cols-5 gap-1.5">
          <Control
            icon="first"
            label={several ? 'Go back to the start of this part, or to the part before it' : 'Go back to the first move'}
            disabled={at === 0 && !half}
            onClick={() => jump(at > startOf(part) || half ? startOf(part) : startOf(part - 1))}
          >
            {several ? 'Part' : 'Start'}
          </Control>
          <Control icon="back" label="Go back one move" disabled={at === 0 && !half} onClick={back}>
            Back
          </Control>
          {playing ? (
            <Control icon="pause" label="Pause" disabled={false} onClick={pause}>
              Pause
            </Control>
          ) : (
            <Control icon="play" label={several ? 'Play this part' : 'Play the moves'} disabled={at >= total} onClick={() => playTo(ends[part])}>
              Play
            </Control>
          )}
          <Control icon="next" label="Make the next move" strong disabled={at >= total} onClick={forward}>
            Next
          </Control>
          <Control
            icon="last"
            label={several ? 'Skip to the end of this part' : 'Skip to the end'}
            disabled={at >= total}
            onClick={() => jump(ends[part])}
          >
            {several ? 'Part' : 'End'}
          </Control>
        </div>
        <p className="mt-2 text-[0.8rem] text-ink-3">
          The arrow on the cube shows the next turn. You can also make the turns yourself.
          <span className="touch:hidden"> On a keyboard, use the ← and → keys.</span>
        </p>
      </div>
      <ol className="flex flex-col gap-2">
        {parts.map((p, i) => {
          const active = !done && i === shownPart
          return (
            <li
              key={i}
              aria-current={active ? 'step' : undefined}
              className={`rounded-lg border px-3 py-2 ${active && several ? 'border-ink-3' : 'border-line'} ${ends[i] <= shown ? 'bg-paper' : ''}`}
            >
              <span className="flex flex-wrap gap-0.5 touch:gap-1">
                {p.moves.map((m, k) => {
                  const n = startOf(i) + k
                  return (
                    <button
                      key={k}
                      type="button"
                      aria-label={`${m}, go to move ${n + 1}`}
                      aria-current={n === shown ? 'step' : undefined}
                      onClick={() => jump(n)}
                      className={`rounded-[5px] px-1.5 py-0.5 font-mono font-semibold touch:min-h-9 touch:min-w-9 ${
                        n === shown ? 'bg-ink text-white' : n < shown ? 'text-ink-3 hover:bg-line' : 'hover:bg-line'
                      }`}
                    >
                      {m}
                    </button>
                  )
                })}
              </span>
              <p className="mt-1 text-[0.88rem] leading-snug text-ink-2">{p.note}</p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
