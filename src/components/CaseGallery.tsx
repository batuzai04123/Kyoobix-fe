import { useEffect, useMemo, useState } from 'react'
import { STEP_MASKS, type PieceMask } from '../cube/mask'
import { invertAlg, parseAlg } from '../cube/moves'
import { Alg } from './Bits'
import { LESSON_PACE, waitAfter } from '../lib/cubeSpeed'
import { CubeStage } from './CubeStage'
import type { CameraSide } from './CubeView'

export interface GalleryCase {
  /** What to look for. */
  look: string
  /** What to do about it. */
  alg: string
  note?: string
  /** Moves already done before the case appears, when more than the inverse is needed. */
  before?: string
}

/** The moves that set a case up: the solution backwards. */
export const gallerySetup = (c: GalleryCase) => [...parseAlg(c.before ?? ''), ...invertAlg(parseAlg(c.alg))]

/** A list of small cases beside one cube. Pick one to see it, play it to see it solved. */
export function CaseGallery({
  title,
  cases,
  mask,
  maskOf,
  home = 'right',
}: {
  title: string
  cases: readonly GalleryCase[]
  mask?: PieceMask
  maskOf?: (scramble: readonly string[], moves: readonly string[]) => PieceMask
  home?: CameraSide
}) {
  const [active, setActive] = useState(0)
  const [count, setCount] = useState(0)
  const [playing, setPlaying] = useState(false)
  const kase = cases[active]
  const setup = useMemo(() => gallerySetup(kase), [kase])
  const alg = useMemo(() => parseAlg(kase.alg), [kase])
  const moves = useMemo(() => alg.slice(0, count), [alg, count])
  const running = playing && count < alg.length

  useEffect(() => {
    if (!running) return
    const id = window.setTimeout(() => setCount((c) => c + 1), count === 0 ? 120 : waitAfter(alg[count - 1], LESSON_PACE))
    return () => window.clearTimeout(id)
  }, [running, count, alg])

  const pick = (i: number) => {
    setActive(i)
    setCount(0)
    setPlaying(false)
  }
  const shownMask = maskOf?.(setup, moves) ?? mask ?? STEP_MASKS.full

  return (
    <figure className="my-8 overflow-clip rounded-xl border border-line bg-white">
      <figcaption className="border-b border-line px-5 py-3 font-semibold">{title}</figcaption>
      <div className="demo-grid wide:grid wide:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="demo-cube p-3">
          <CubeStage
            scramble={setup.join(' ')}
            moves={moves}
            pace={LESSON_PACE}
            mask={shownMask}
            home={home}
            label={`${title}: ${kase.look}`}
            className="wide:h-[330px]"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2 px-1">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (count >= alg.length) setCount(0)
                setPlaying(!running)
              }}
            >
              {running ? 'Pause' : count >= alg.length ? 'Play again' : 'Play'}
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              disabled={count >= alg.length}
              onClick={() => {
                setPlaying(false)
                setCount((c) => Math.min(c + 1, alg.length))
              }}
            >
              One turn
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              disabled={count === 0}
              onClick={() => {
                setPlaying(false)
                setCount(0)
              }}
            >
              Start over
            </button>
            {count > 0 && <span className="font-mono text-[0.95rem] font-semibold">{moves.join(' ')}</span>}
          </div>
        </div>
        <ul className="flex flex-col gap-1 p-3 wide:max-h-[26rem] wide:overflow-y-auto wide:pl-1">
          {cases.map((c, i) => (
            <li key={`${c.look}${c.alg}`}>
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => pick(i)}
                className={`w-full rounded-lg px-3 py-2 text-left transition-colors ${i === active ? 'bg-paper' : 'hover:bg-paper/60'}`}
              >
                <span className="block text-[0.92rem] leading-snug font-medium">{c.look}</span>
                <span className="mt-1 block">
                  <Alg>{c.alg}</Alg>
                </span>
                {c.note && i === active && <span className="mt-1 block text-[0.88rem] leading-snug text-ink-2">{c.note}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  )
}
