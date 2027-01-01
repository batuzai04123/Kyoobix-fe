import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ModeLine } from '../../app/ModeSwitch'
import { useStored } from '../../lib/storage'
import type { Session } from '../../lib/useSession'
import { Key } from '../Bits'

/** Pieces every trainer page is made of, so they all look and read alike. */

export function Panel({ title, aside, children }: { title?: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-white p-4">
      {title && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[1.05rem] font-semibold">{title}</h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  )
}

export function TrainerPage({
  color,
  kicker,
  title,
  intro,
  settings,
  chosen,
  left,
  right,
}: {
  color: string
  kicker: string
  title: string
  intro: ReactNode
  settings?: ReactNode
  /** The main setting in a few words, for small screens, where the settings are folded away. */
  chosen?: string
  left: ReactNode
  right: ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="trainer mx-auto max-w-[78rem]">
      <header className="trainer-head flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="trainer-title">
          <p className="flex items-center gap-2 text-[0.88rem] font-medium text-ink-3">
            <span className="size-3 rounded-[3px]" style={{ background: color }} />
            {kicker}
          </p>
          <h1 className="mt-1.5 text-[1.75rem] font-bold sm:text-[2.2rem]">{title}</h1>
          <div className="mt-1.5">
            <ModeLine />
          </div>
        </div>
        <p className="trainer-intro max-w-[32rem] text-[0.92rem] text-ink-2">{intro}</p>
      </header>
      {settings && (
        <div className="trainer-settings mt-4 rounded-xl border border-line bg-white wide:mt-6">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2 text-left text-[0.92rem] wide:hidden"
          >
            <span>
              <strong className="font-semibold">Settings</strong>
              {chosen && <span className="text-ink-3">: {chosen}</span>}
            </span>
            <span className="shrink-0 underline underline-offset-2">{open ? 'Close' : 'Change'}</span>
          </button>
          <div className={`p-4 wide:block wide:p-5 ${open ? 'border-t border-line' : 'hidden'}`}>{settings}</div>
        </div>
      )}
      <div className="page-grid mt-4 wide:mt-5 wide:grid wide:gap-5 wide:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="min-w-0 flex-col gap-4 wide:flex">{left}</div>
        <div className="min-w-0 flex-col gap-4 wide:flex">{right}</div>
      </div>
    </div>
  )
}

export function Setting({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-[0.86rem] font-semibold">{label}</p>
      {children}
    </div>
  )
}

export function InlineLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="text-st-blue underline underline-offset-2">
      {children}
    </Link>
  )
}

export function ScrambleBar({
  scramble,
  waiting,
  children,
}: {
  scramble: readonly string[] | null
  waiting: ReactNode
  /** The list of earlier scrambles. */
  children?: ReactNode
}) {
  return (
    <div className="rounded-xl border border-line bg-white px-4 py-3">
      <p className="text-[0.8rem] font-medium text-ink-3">Scramble (yellow on top, green in front)</p>
      {scramble ? (
        <p className="scramble mt-1 font-mono text-[1.12rem] leading-relaxed font-semibold break-words">{scramble.join(' ')}</p>
      ) : (
        <p className="mt-1 text-ink-3">{waiting}</p>
      )}
      {children}
    </div>
  )
}

/** Moves made so far, with undo, start over and the next case. */
export function MovesBar({
  session,
  onNew,
  newLabel = 'New case',
  ready = true,
  children,
}: {
  session: Session
  onNew: () => void
  newLabel?: string
  ready?: boolean
  children?: ReactNode
}) {
  const none = session.moves.length === 0
  return (
    <div className="rounded-xl border border-line bg-white px-4 py-3">
      <div className="flex flex-wrap items-center gap-2 wide:gap-x-4">
        <p className="min-w-0 grow basis-full sm:basis-52">
          <span className="text-[0.8rem] font-medium text-ink-3">Your moves </span>
          <span className="font-mono text-[1.05rem] font-semibold break-words">
            {session.merged.length ? (
              session.merged.join(' ')
            ) : (
              <span className="font-sans font-normal text-ink-3">none yet</span>
            )}
          </span>
          {session.count > 0 && <span className="ml-2 text-[0.86rem] text-ink-3">({session.count})</span>}
        </p>
        <button type="button" className="btn btn-quiet max-sm:flex-1" onClick={session.undo} disabled={none || session.playing}>
          Undo <Key>⌫</Key>
        </button>
        <button type="button" className="btn btn-quiet max-sm:flex-1 max-sm:whitespace-nowrap" onClick={session.restart} disabled={none}>
          Start over <Key>Esc</Key>
        </button>
        <button type="button" className="btn btn-primary max-sm:flex-1 max-sm:whitespace-nowrap" onClick={onNew} disabled={!ready}>
          {newLabel} <Key>Space</Key>
        </button>
      </div>
      {children}
    </div>
  )
}

/** The card with the turn buttons. Fingers can swipe instead, so on phones it is closed until the reader opens it. */
export function PadBox({ children }: { children: ReactNode }) {
  const [open, setOpen] = useStored('turn-buttons', false)
  return (
    <div className="rounded-xl border border-line bg-white">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="hidden min-h-11 w-full items-center justify-between gap-3 px-4 py-2 text-left text-[0.92rem] touch:flex"
      >
        <strong className="font-semibold">Turn buttons</strong>
        <span className="shrink-0 underline underline-offset-2">{open ? 'Hide' : 'Show'}</span>
      </button>
      <div className={`p-4 ${open ? 'touch:border-t touch:border-line' : 'touch:hidden'}`}>{children}</div>
    </div>
  )
}

/** How to turn the cube without buttons or keys. */
export function SwipeHelp({ wide = false }: { wide?: boolean }) {
  return (
    <p className="mt-2.5 hidden text-[0.84rem] leading-snug text-ink-2 touch:block">
      Swipe a layer on the cube to turn it. Swipe next to the cube to look around.
      {wide && (
        <>
          {' '}
          For turns like <span className="alg">r</span>, press <strong className="font-semibold">Two layers</strong> first.
        </>
      )}
    </p>
  )
}

export function Notice({ tone, children }: { tone: 'good' | 'more' | 'plain'; children: ReactNode }) {
  const bg = { good: 'bg-st-green/15', more: 'bg-st-orange/15', plain: 'bg-paper' }[tone]
  return (
    <p role="status" className={`mt-3 rounded-lg px-3 py-2 text-[0.95rem] font-medium ${bg}`}>
      {children}
    </p>
  )
}

export function Toggle({
  checked,
  onChange,
  children,
}: {
  checked: boolean
  onChange: (on: boolean) => void
  children: ReactNode
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-[0.84rem] text-ink-2 touch:min-h-11">
      <input type="checkbox" className="size-4 accent-ink" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {children}
    </label>
  )
}

export function BigNumber({ value, unit }: { value: ReactNode; unit: string }) {
  return (
    <p className="text-[2.3rem] leading-none font-bold">
      {value}
      <span className="ml-2 text-[0.9rem] font-medium text-ink-3">{unit}</span>
    </p>
  )
}

/** Plain list of alternative solutions with a play button each. */
export function SolutionList({
  title,
  note,
  solutions,
  onPlay,
}: {
  title: string
  note?: string
  solutions: readonly (readonly string[])[]
  onPlay: (moves: readonly string[]) => void
}) {
  if (solutions.length === 0) return null
  return (
    <div>
      <h3 className="text-[0.95rem] font-semibold">{title}</h3>
      {note && <p className="text-[0.8rem] text-ink-3">{note}</p>}
      <ul className="mt-2 flex flex-col gap-1">
        {solutions.map((moves) => (
          <li key={moves.join(' ')} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2">
            <span className="flex flex-1 flex-wrap gap-1">
              {moves.map((m, i) => (
                <span key={i} className="alg">
                  {m}
                </span>
              ))}
            </span>
            <button type="button" className="btn btn-quiet shrink-0 !px-3 !py-1 text-[0.82rem]" onClick={() => onPlay(moves)}>
              Play
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
