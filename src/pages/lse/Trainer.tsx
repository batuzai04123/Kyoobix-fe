import { useCallback, useEffect, useMemo, useState } from 'react'
import { Alg, Segmented } from '../../components/Bits'
import { CubeStage } from '../../components/CubeStage'
import {
  BigNumber,
  InlineLink,
  MovesBar,
  Notice,
  Panel,
  ScrambleBar,
  Setting,
  SolutionList,
  Toggle,
  TrainerPage,
} from '../../components/trainer/Layout'
import { EMPTY_STATS, MovePad, StatsPanel, recordSolve, type PadRow, type Stats } from '../../components/trainer/parts'
import {
  lseDistance,
  lseFromCube,
  lseRoute,
  lseScramble,
  meets,
  randomLse,
  readOrientation,
  solveLse,
  type LseGoal,
  type LseState,
} from '../../cube/lse'
import { STEP_MASKS } from '../../cube/mask'
import { lseMask } from '../../lib/lseMask'
import { useStored } from '../../lib/storage'
import { useLse } from '../../lib/useLse'
import { usePuzzle } from '../../lib/usePuzzle'
import { useSession } from '../../lib/useSession'

type Part = '4a' | '4b' | '4c' | 'both' | 'all'

const PARTS: Record<Part, { label: string; from: LseGoal | null; goal: LseGoal; ask: string }> = {
  '4a': { label: 'Orient', from: null, goal: '4a', ask: 'Turn every edge the right way round.' },
  '4b': { label: 'Left and right', from: '4a', goal: '4b', ask: 'Put yellow-red and yellow-orange between their corners.' },
  '4c': { label: 'Middle slice', from: '4b', goal: '4c', ask: 'Solve the last four edges and the centres.' },
  both: { label: 'Both at once', from: null, goal: '4b', ask: 'Orient, and place left and right, in as few moves as you can.' },
  all: { label: 'All three', from: null, goal: '4c', ask: 'Finish the cube.' },
}
const PART_NAME: Record<LseGoal, string> = { '4a': 'Orient', '4b': 'Left and right edges', '4c': 'Middle slice' }
const PAD: PadRow[] = [{ label: 'The only two turns you need', families: ['M', 'U'] }]
const FAMILIES = ['M', 'U']
const TARGETS: Record<string, number> = { '4a': 0.9, '4b': 0.9, '4c': 0.9 }

interface Settings {
  part: Part
  light: boolean
  coach: boolean
}
interface Case {
  state: LseState
  scramble: string[]
}

export default function Trainer() {
  const puzzle = usePuzzle()
  const tables = useLse()
  const [settings, setSettings] = useStored<Settings>('lse-trainer', { part: '4a', light: true, coach: true })
  const [stats, setStats] = useStored<Stats>('lse-stats', {})
  const [current, setCurrent] = useState<Case | null>(null)
  const [aided, setAided] = useState(false)
  const [recorded, setRecorded] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [hint, setHint] = useState<{ at: number; move: string } | null>(null)
  const { part } = settings
  const { goal, from, ask } = PARTS[part]

  const [locked, setLocked] = useState(false)
  const next = useCallback(() => {
    if (!tables) return
    const state = randomLse(tables, from, goal)
    setCurrent({ state, scramble: lseScramble(tables, state) })
    setAided(false)
    setRecorded(false)
    setRevealed(false)
    setHint(null)
  }, [tables, from, goal])
  const session = useSession({ families: FAMILIES, locked: locked || !current, onNew: next })
  const { moves, count, playing, restart } = session
  useEffect(() => {
    // A new part, or the tables becoming ready, starts a fresh case.
    next()
  }, [next])
  useEffect(() => {
    restart()
  }, [current, restart])

  const now = useMemo(
    () => (puzzle && current ? lseFromCube(puzzle.cube(current.scramble, moves)) : null),
    [puzzle, current, moves],
  )
  const togo = tables && now ? lseDistance(tables, goal, now) : null
  const best = tables && current ? lseDistance(tables, goal, current.state) : null
  const done = now !== null && moves.length > 0 && meets(goal, now)
  const finished = done && !playing
  if (finished !== locked) setLocked(finished)
  if (finished && !recorded && best !== null) {
    setRecorded(true)
    setStats((prev) => recordSolve(prev, part, count - best, aided))
  }

  const solutions = useMemo(
    () =>
      tables && current && revealed
        ? { best: solveLse(tables, goal, current.state, 0, 8), more: solveLse(tables, goal, current.state, 1, 30) }
        : null,
    [tables, current, goal, revealed],
  )
  const longer = solutions?.more.filter((m) => m.length > (best ?? 0)).slice(0, 6) ?? []
  const route = useMemo(
    () => (tables && current && revealed && (part === 'all' || part === 'both') ? lseRoute(tables, current.state) : null),
    [tables, current, revealed, part],
  )
  const routeShown = route?.filter((r) => r.moves.length > 0 && !(part === 'both' && r.goal === '4c'))

  const mask = useMemo(() => {
    if (!current) return STEP_MASKS.lse
    if (part === '4b' || part === '4c') return lseMask(puzzle, part, current.scramble)
    return settings.light && now && !meets('4a', now) ? lseMask(puzzle, '4a', current.scramble, moves) : STEP_MASKS.lse
  }, [puzzle, current, part, settings.light, now, moves])

  const eo = now && readOrientation(now)
  const play = (m: readonly string[]) => {
    if (!recorded) setAided(true)
    session.play(m, 'start')
  }

  return (
    <TrainerPage
      color="var(--color-st-green)"
      kicker="Step 4: Last Six Edges"
      title="Last Six Edges trainer"
      intro={
        <>
          Blocks and corners are done; only M and U are left. Every position is equally likely, as in real solves. New here?
          Start with <InlineLink to="/last-six-edges/whats-left">What is left</InlineLink>.
        </>
      }
      settings={
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <Setting label="Part">
            <Segmented
              label="Part of the step"
              value={part}
              onChange={(p) => setSettings({ ...settings, part: p })}
              options={(Object.keys(PARTS) as Part[]).map((p) => ({ value: p, label: PARTS[p].label }))}
            />
          </Setting>
          {(part === '4a' || part === 'both' || part === 'all') && (
            <Toggle checked={settings.light} onChange={(light) => setSettings({ ...settings, light })}>
              Light up bad edges
            </Toggle>
          )}
        </div>
      }
      left={
        <>
          <ScrambleBar scramble={current?.scramble ?? null} waiting="Mapping all 184,320 positions..." />
          <CubeStage
            scramble={current?.scramble.join(' ') ?? ''}
            moves={moves}
            mask={mask}
            home="right"
            speed={3.4}
            label="Last six edges"
            className="h-[24rem] wide:h-[28rem]"
          />
          <MovesBar session={session} onNew={next} ready={tables !== null}>
            {finished && best !== null && (
              <Notice tone={aided ? 'plain' : count <= best ? 'good' : 'more'}>
                {aided
                  ? `Done with help in ${count} moves. Press Start over and try it from memory.`
                  : count <= best
                    ? `Done in ${count}, the shortest possible.`
                    : `Done in ${count}. The shortest is ${best}.`}
              </Notice>
            )}
          </MovesBar>
          <div className="rounded-xl border border-line bg-white p-4">
            <MovePad rows={PAD} onMove={session.turn} disabled={locked || playing || !current} />
          </div>
        </>
      }
      right={
        <>
          <Panel
            title={ask}
            aside={
              <Toggle checked={settings.coach} onChange={(coach) => setSettings({ ...settings, coach })}>
                Live feedback
              </Toggle>
            }
          >
            {settings.coach ? (
              <>
                <BigNumber value={done ? 0 : (togo ?? '–')} unit={togo === 1 && !done ? 'move to go' : 'moves to go'} />
                {best !== null && <p className="mt-1.5 text-[0.86rem] text-ink-2">Started at {best}</p>}
                {eo && part !== '4b' && part !== '4c' && (
                  <p className="mt-2 text-[0.92rem]">
                    {!eo.centersReady
                      ? "Green or blue is on top. One M or M' first; after that you can count bad edges."
                      : eo.badTop.length + eo.badBottom.length === 0
                        ? 'Every edge is good.'
                        : `Bad edges: ${eo.badTop.length} on top, ${eo.badBottom.length} at the bottom.${
                            eo.badTop.length === 3 && eo.badBottom.length === 1 ? ' That is an arrow.' : ''
                          }`}
                  </p>
                )}
              </>
            ) : (
              <p className="text-[0.88rem] text-ink-3">Feedback is hidden. You will still be told when it is done.</p>
            )}
          </Panel>

          <Panel title="Stuck?">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-quiet"
                disabled={!tables || !now || done || playing}
                onClick={() => {
                  if (!tables || !now) return
                  if (!recorded) setAided(true)
                  const move = solveLse(tables, goal, now, 0, 1)[0]?.[0]
                  if (move) setHint({ at: moves.length, move })
                }}
              >
                Show the next move
              </button>
              <button
                type="button"
                className="btn btn-quiet"
                disabled={!current}
                aria-expanded={revealed}
                onClick={() => {
                  setRevealed(!revealed)
                  if (!recorded) setAided(true)
                }}
              >
                {revealed ? 'Hide solutions' : 'Show solutions'}
              </button>
            </div>
            {hint && hint.at === moves.length && !done && (
              <p className="mt-3 text-[0.92rem]">
                From here, a shortest solution starts with <Alg>{hint.move}</Alg>
              </p>
            )}
            {aided && !recorded && (
              <p className="mt-2 text-[0.8rem] text-ink-3">This case no longer counts towards your record.</p>
            )}
            {solutions && (
              <div className="mt-4 flex flex-col gap-5 border-t border-line pt-4">
                {routeShown && routeShown.length > 0 && (
                  <div>
                    <h3 className="text-[0.95rem] font-semibold">
                      Part by part: {routeShown.reduce((n, r) => n + r.moves.length, 0)} moves
                    </h3>
                    <ul className="mt-2 flex flex-col gap-1.5">
                      {routeShown.map((r) => (
                        <li key={r.goal} className="flex flex-wrap items-baseline gap-2 text-[0.88rem] text-ink-2">
                          <span className="w-40">{PART_NAME[r.goal]}</span>
                          <Alg>{r.moves.join(' ')}</Alg>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className="btn btn-quiet mt-2 !px-3 !py-1 text-[0.82rem]"
                      onClick={() => play(routeShown.flatMap((r) => r.moves))}
                    >
                      Play
                    </button>
                  </div>
                )}
                <SolutionList title={`Shortest: ${best} moves`} solutions={solutions.best} onPlay={play} />
                <SolutionList title="One move longer" solutions={longer} onPlay={play} />
              </div>
            )}
          </Panel>

          <Panel title="Your record at this part">
            <StatsPanel
              level={part}
              stats={stats}
              targets={TARGETS}
              onReset={() => setStats((prev) => ({ ...prev, [part]: EMPTY_STATS }))}
            />
          </Panel>
        </>
      }
    />
  )
}
