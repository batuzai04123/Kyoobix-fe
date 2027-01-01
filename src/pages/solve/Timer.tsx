import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Key } from '../../components/Bits'
import { InlineLink, Panel, ScrambleBar, Toggle, TrainerPage } from '../../components/trainer/Layout'
import { ScrambleHistory } from '../../components/trainer/ScrambleHistory'
import { SOLVE_STEPS, STEP_NAME } from '../../cube/coach'
import { parseAlg } from '../../cube/moves'
import { useTouch } from '../../lib/useTouch'
import { useWakeLock } from '../../lib/useWakeLock'
import { randomFullScramble } from '../../cube/scramble'
import { averageOf, clock, solveTime, splitMeans, type Solve } from '../../lib/solveStats'
import { isTypingTarget } from '../../lib/keys'
import { STEP_VIEW } from '../../lib/stepView'
import { useSimple } from '../../lib/mode'
import { useScrambles } from '../../lib/scrambles'
import { useStored } from '../../lib/storage'

const INSPECTION = 15000
const GRACE = 17000

type Phase =
  | { name: 'idle' }
  | { name: 'inspect'; start: number }
  | { name: 'run'; start: number; splits: number[]; late: boolean }
  | { name: 'done'; solve: Solve }

/** The simple timer has one start and one stop, like a stopwatch. */
const PLAIN = { splits: false, inspection: false }

export default function Timer() {
  const simple = useSimple()
  const [chosen, setSettings] = useStored('timer', { splits: true, inspection: true })
  const settings = simple ? PLAIN : chosen
  const [solves, setSolves] = useStored<Solve[]>('timer-solves', [])
  const [scramble, setScramble] = useState<string[] | null>(null)
  const [phase, setPhase] = useState<Phase>({ name: 'idle' })
  const [now, setNow] = useState(0)

  const scrambles = useScrambles('timer')
  const { add, last: lastSaved, select, change } = scrambles
  const request = useRef(0)
  const newScramble = useCallback(() => {
    setScramble(null)
    const id = ++request.current
    void randomFullScramble().then((s) => {
      if (id !== request.current) return
      add(s, 'solve')
      setScramble(s)
    })
  }, [add])
  useEffect(() => {
    // Come back to the scramble this page was left with, unless it is already solved.
    const entry = lastSaved()
    if (entry && !entry.result) setScramble(parseAlg(entry.scramble))
    else newScramble()
  }, [lastSaved, newScramble])

  const ticking = phase.name === 'inspect' || phase.name === 'run'
  useEffect(() => {
    if (!ticking) return
    const id = window.setInterval(() => setNow(performance.now()), 40)
    return () => window.clearInterval(id)
  }, [ticking])

  const press = useCallback(() => {
    const t = performance.now()
    setNow(t)
    if (phase.name === 'idle' || phase.name === 'done') {
      if (!scramble) return
      setPhase(settings.inspection ? { name: 'inspect', start: t } : { name: 'run', start: t, splits: [], late: false })
    } else if (phase.name === 'inspect') {
      setPhase({ name: 'run', start: t, splits: [], late: t - phase.start > INSPECTION })
    } else {
      const splits = [...phase.splits, t - phase.start]
      if (settings.splits && splits.length < 4) {
        setPhase({ ...phase, splits })
        return
      }
      const solve: Solve = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        scramble: scramble?.join(' ') ?? '',
        ms: t - phase.start,
        late: phase.late,
        splits: settings.splits ? splits : [],
      }
      setPhase({ name: 'done', solve })
      setSolves((prev) => [...prev, solve].slice(-1000))
      const entry = lastSaved()
      if (entry) change(entry.id, { result: clock(solveTime(solve)) })
      newScramble()
    }
  }, [phase, scramble, settings, setSolves, newScramble, lastSaved, change])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return
      if (e.key === 'Escape' && ticking) {
        setPhase({ name: 'idle' })
        return
      }
      if (e.key !== ' ') return
      // Space belongs to the timer even when a button has the focus.
      e.preventDefault()
      if (e.target instanceof HTMLElement) e.target.blur()
      press()
    }
    const onUp = (e: KeyboardEvent) => {
      if (e.key === ' ' && !isTypingTarget(e.target)) e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onUp)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onUp)
    }
  }, [press, ticking])

  const touch = useTouch()
  useWakeLock(ticking)

  const last = phase.name === 'done' ? phase.solve : null
  const left = phase.name === 'inspect' ? INSPECTION - (now - phase.start) : 0
  const running = phase.name === 'run' ? phase : null
  const face =
    phase.name === 'inspect'
      ? left > 0
        ? String(Math.ceil(left / 1000))
        : left > INSPECTION - GRACE
          ? '+2'
          : 'Too long'
      : running
        ? clock(Math.max(0, now - running.start), 1)
        : last
          ? clock(solveTime(last))
          : '0.00'
  const tap = touch ? 'Tap here' : 'Tap here or press Space'
  const say =
    phase.name === 'inspect'
      ? `Plan your First Block. ${tap} when you start to turn.`
      : running
        ? settings.splits
          ? running.splits.length < 3
            ? `${tap} when you finish: ${STEP_NAME[SOLVE_STEPS[running.splits.length]]}`
            : `${tap} when the cube is solved`
          : `${tap} when the cube is solved`
        : settings.inspection
          ? `Scramble your cube. Then ${tap.toLowerCase().replace('space', 'Space')} to start the inspection time`
          : `Scramble your cube. Then ${tap.toLowerCase().replace('space', 'Space')} to start`

  const stats = useMemo(() => {
    const times = solves.map(solveTime)
    return {
      best: times.length ? Math.min(...times) : null,
      ao5: averageOf(times, 5),
      ao12: averageOf(times, 12),
      splits: splitMeans(solves, 12),
    }
  }, [solves])
  const show = (ms: number | null) => (ms === null ? '–' : clock(ms))

  return (
    <TrainerPage
      color="var(--color-st-blue)"
      kicker="Full solves"
      title="Timer"
      intro={
        <>
          Use this with your real cube.{' '}
          {simple
            ? `${touch ? 'Tap' : 'Press Space'} to start, and again when the cube is solved.`
            : `${touch ? 'Tap' : 'Press Space'} at the end of each step to see how long it takes.`}{' '}
          To check your moves, use{' '}
          <InlineLink to="/solve/reconstruct">Check a solve</InlineLink>.
        </>
      }
      left={
        <>
          <ScrambleBar scramble={scramble} waiting="Making a scramble...">
            {!simple && (
              <ScrambleHistory
                scrambles={scrambles}
                disabled={ticking}
                onOpen={(e) => {
                  request.current++
                  select(e.id)
                  setScramble(parseAlg(e.scramble))
                  setPhase({ name: 'idle' })
                }}
              />
            )}
          </ScrambleBar>
          <button
            type="button"
            onClick={press}
            className="mat flex min-h-[min(20rem,calc(100svh-var(--bar)-1rem))] w-full flex-col items-center justify-center gap-4 rounded-xl px-4 py-6 text-center wide:py-10 select-none"
            style={{ touchAction: 'manipulation' }}
          >
            <span
              className="font-mono text-[4.6rem] leading-none font-bold tabular-nums wide:text-[6.5rem]"
              style={{ color: phase.name === 'inspect' && left <= 5000 ? 'var(--color-st-yellow)' : '#fff' }}
              aria-live={ticking ? 'off' : 'polite'}
            >
              {face}
            </span>
            <span className="text-[1rem] text-mat-ink">{say}</span>
            {running && settings.splits && (
              <span className="flex gap-2" aria-hidden>
                {SOLVE_STEPS.map((s, i) => (
                  <span
                    key={s}
                    className="size-4 rounded-[4px]"
                    style={{ background: i <= running.splits.length ? STEP_VIEW[s].color : 'var(--color-mat-line)' }}
                  />
                ))}
              </span>
            )}
          </button>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-line bg-white px-4 py-3">
            {!simple && (
              <>
                <Toggle checked={settings.splits} onChange={(splits) => setSettings({ ...settings, splits })}>
                  Time each step
                </Toggle>
                <Toggle checked={settings.inspection} onChange={(inspection) => setSettings({ ...settings, inspection })}>
                  15 seconds of inspection
                </Toggle>
              </>
            )}
            <span className="flex-1" />
            <button type="button" className="btn btn-quiet" disabled={!ticking} onClick={() => setPhase({ name: 'idle' })}>
              Stop without saving <Key>Esc</Key>
            </button>
            <button type="button" className="btn btn-quiet" disabled={ticking} onClick={newScramble}>
              New scramble
            </button>
          </div>
        </>
      }
      right={
        <>
          <Panel title="Times">
            <dl className="grid grid-cols-3 gap-3">
              {(
                [
                  ['Best', stats.best],
                  ['Last 5', stats.ao5],
                  ['Last 12', stats.ao12],
                ] as const
              ).map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[0.82rem] text-ink-3">{label}</dt>
                  <dd className="font-mono text-[1.35rem] font-bold tabular-nums">{show(value)}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-[0.8rem] text-ink-3">
              The averages do not count your best and worst times, like in competitions. Solves saved in this browser: {solves.length}.
            </p>
          </Panel>

          {!simple && (
            <Panel title="Time for each step">
              {last && last.splits.length === 4 && <SplitBar title="Last solve" splits={last.splits} />}
              {stats.splits ? (
                <SplitBar title={`Average of the last ${stats.splits.count}`} splits={stats.splits.splits} />
              ) : (
                <p className="text-[0.88rem] text-ink-3">
                  Turn on "Time each step" and do a solve. Then you will see your time for the four steps here.
                </p>
              )}
              <p className="mt-3 text-[0.84rem] text-ink-3">
                About 19% of the moves are for the First Block, 28% for the Second Block, 23% for the corners and 30% for the last six
                edges. If one step takes a much bigger part of your time, you probably stop to think there. Practise that step.
              </p>
            </Panel>
          )}

          <Panel title="Solves">
            {solves.length === 0 ? (
              <p className="text-[0.88rem] text-ink-3">No solves yet.</p>
            ) : (
              <ul className="max-h-[20rem] overflow-y-auto">
                {solves
                  .slice(-50)
                  .toReversed()
                  .map((s, i) => (
                    <li key={s.id} className="flex items-baseline gap-3 border-b border-line py-1.5 last:border-0">
                      <span className="w-9 text-right font-mono text-[0.8rem] text-ink-3">{solves.length - i}</span>
                      <span className="w-20 font-mono font-semibold tabular-nums">{clock(solveTime(s))}</span>
                      <span className="min-w-0 flex-1 truncate font-mono text-[0.76rem] text-ink-3" title={s.scramble}>
                        {s.scramble}
                      </span>
                      <button
                        type="button"
                        className="text-[0.8rem] text-ink-3 underline"
                        aria-label={`Delete solve ${solves.length - i}`}
                        onClick={() => setSolves((prev) => prev.filter((x) => x.id !== s.id))}
                      >
                        Delete
                      </button>
                    </li>
                  ))}
              </ul>
            )}
          </Panel>
        </>
      }
    />
  )
}

function SplitBar({ title, splits }: { title: string; splits: readonly number[] }) {
  const total = splits[3]
  const parts = splits.map((end, i) => end - (splits[i - 1] ?? 0))
  return (
    <div className="mb-4">
      <p className="text-[0.88rem] font-medium">{title}</p>
      <div className="mt-1.5 flex h-5 gap-[2px]" aria-hidden>
        {parts.map((ms, i) => (
          <span
            key={SOLVE_STEPS[i]}
            title={`${STEP_NAME[SOLVE_STEPS[i]]}: ${clock(ms)}`}
            className="h-full rounded-[3px]"
            style={{ width: `${(100 * ms) / total}%`, background: STEP_VIEW[SOLVE_STEPS[i]].color }}
          />
        ))}
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[0.84rem]">
        {parts.map((ms, i) => (
          <li key={SOLVE_STEPS[i]} className="flex items-center gap-2">
            <span className="size-2.5 shrink-0 rounded-[2px]" style={{ background: STEP_VIEW[SOLVE_STEPS[i]].color }} />
            <span className="flex-1 truncate">{STEP_NAME[SOLVE_STEPS[i]]}</span>
            <span className="font-mono tabular-nums">{clock(ms)}</span>
            <span className="w-9 text-right text-ink-3">{Math.round((100 * ms) / total)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
