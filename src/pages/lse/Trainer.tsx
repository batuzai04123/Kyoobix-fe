import { useCallback, useEffect, useMemo, useState } from 'react'
import { Alg, Segmented } from '../../components/Bits'
import { CubeStage } from '../../components/CubeStage'
import {
  BigNumber,
  InlineLink,
  MovesBar,
  Notice,
  PadBox,
  Panel,
  ScrambleBar,
  Setting,
  SolutionList,
  SwipeHelp,
  Toggle,
  TrainerPage,
} from '../../components/trainer/Layout'
import { ScrambleHistory } from '../../components/trainer/ScrambleHistory'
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
import { parseAlg } from '../../cube/moves'
import { lseMask } from '../../lib/lseMask'
import { useScrambles, type SavedScramble } from '../../lib/scrambles'
import { useSimple } from '../../lib/mode'
import { useStored } from '../../lib/storage'
import { useLse } from '../../lib/useLse'
import { usePuzzle } from '../../lib/usePuzzle'
import { useSession } from '../../lib/useSession'

type Part = '4a' | '4b' | '4c' | 'both' | 'all'

const PARTS: Record<Part, { label: string; from: LseGoal | null; goal: LseGoal; ask: string }> = {
  '4a': { label: 'Fix bad edges', from: null, goal: '4a', ask: 'Make all six edges good.' },
  '4b': { label: 'Left and right', from: '4a', goal: '4b', ask: 'Put yellow-red and yellow-orange between their corners.' },
  '4c': { label: 'Middle slice', from: '4b', goal: '4c', ask: 'Solve the last four edges and the centres.' },
  both: { label: 'Both at once', from: null, goal: '4b', ask: 'Fix the bad edges and solve the left and right edges. Use as few moves as you can.' },
  all: { label: 'All three', from: null, goal: '4c', ask: 'Solve the rest of the cube.' },
}
const PART_NAME: Record<LseGoal, string> = { '4a': 'Fix bad edges', '4b': 'Left and right edges', '4c': 'Middle slice' }
const PAD: PadRow[] = [{ label: 'You need only these two turns', families: ['M', 'U'] }]
const FAMILIES = ['M', 'U']
const TARGETS: Record<string, number> = { '4a': 0.9, '4b': 0.9, '4c': 0.9 }

/** The parts of the simple trainer: one after the other, and then all of them. */
const SIMPLE_PARTS: Part[] = ['4a', '4b', '4c', 'all']

interface Settings {
  part: Part
  light: boolean
  coach: boolean
}
interface Case {
  id: string
  repeat: boolean
  state: LseState
  scramble: string[]
}

export default function Trainer() {
  const puzzle = usePuzzle()
  const tables = useLse()
  const simple = useSimple()
  const [chosen, setSettings] = useStored<Settings>('lse-trainer', { part: '4a', light: true, coach: true })
  const parts = simple ? SIMPLE_PARTS : (Object.keys(PARTS) as Part[])
  const settings = simple ? { part: parts.includes(chosen.part) ? chosen.part : 'all', light: true, coach: true } : chosen
  const [stats, setStats] = useStored<Stats>('lse-stats', {})
  const [current, setCurrent] = useState<Case | null>(null)
  const [aided, setAided] = useState(false)
  const [recorded, setRecorded] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [hint, setHint] = useState<{ at: number; move: string } | null>(null)
  const { part } = settings
  const { goal, from, ask } = PARTS[part]

  const [locked, setLocked] = useState(false)
  const scrambles = useScrambles('lse')
  const { add, last, select, change } = scrambles
  const show = useCallback(
    (entry: SavedScramble) => {
      const scramble = parseAlg(entry.scramble)
      const state = puzzle && lseFromCube(puzzle.cube(scramble))
      if (!state) return false
      setCurrent({ id: entry.id, repeat: entry.result !== undefined, state, scramble })
      setAided(entry.helped ?? false)
      setRecorded(false)
      setRevealed(false)
      setHint(null)
      return true
    },
    [puzzle],
  )
  const next = useCallback(() => {
    if (!tables) return
    show(add(lseScramble(tables, randomLse(tables, from, goal)), part))
  }, [tables, from, goal, part, show, add])
  const session = useSession({ families: FAMILIES, locked: locked || !current, onNew: next })
  const { moves, count, playing, restart } = session
  useEffect(() => {
    // Come back to the scramble this page was left with; another part starts a fresh one.
    if (!puzzle || !tables) return
    const entry = last()
    if (entry?.kind !== part || !show(entry)) next()
  }, [puzzle, tables, part, last, show, next])
  const openSaved = (entry: SavedScramble) => {
    select(entry.id)
    if (entry.kind === part) show(entry)
    else setSettings({ ...settings, part: entry.kind as Part })
  }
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
    if (!current?.repeat) setStats((prev) => recordSolve(prev, part, count - best, aided))
  }
  const result = recorded && current && !current.repeat ? `${aided ? 'done with help' : 'done'} in ${count}, shortest ${best}` : null
  const caseId = current?.id
  useEffect(() => {
    if (caseId && result) change(caseId, { result })
  }, [caseId, result, change])
  const help = () => {
    if (recorded || !current) return
    setAided(true)
    change(current.id, { helped: true })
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
    help()
    session.play(m, 'start')
  }

  return (
    <TrainerPage
      color="var(--color-st-green)"
      kicker="Step 4: Last Six Edges"
      title="Last Six Edges trainer"
      intro={
        <>
          The blocks and corners are done. Now use only M and U turns. The positions are random, like in a real solve. If you
          are new, start with <InlineLink to="/last-six-edges#whats-left">What is left</InlineLink>.
        </>
      }
      chosen={PARTS[part].label}
      settings={
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <Setting label="Part">
            <Segmented
              label="Part of the step"
              value={part}
              onChange={(p) => setSettings({ ...chosen, part: p })}
              options={parts.map((p) => ({ value: p, label: PARTS[p].label }))}
            />
          </Setting>
          {!simple && (part === '4a' || part === 'both' || part === 'all') && (
            <Toggle checked={settings.light} onChange={(light) => setSettings({ ...settings, light })}>
              Show bad edges
            </Toggle>
          )}
        </div>
      }
      left={
        <>
          <ScrambleBar scramble={current?.scramble ?? null} waiting="Getting ready: checking 184,320 positions...">
            {!simple && (
              <ScrambleHistory
                scrambles={scrambles}
                label={(e) => PARTS[e.kind as Part]?.label ?? ''}
                onOpen={openSaved}
                disabled={!tables || !puzzle}
              />
            )}
          </ScrambleBar>
          <CubeStage
            scramble={current?.scramble.join(' ') ?? ''}
            moves={moves}
            mask={mask}
            home="right"
            speed={3.4}
            pace={session.pace}
            onTurn={session.turn}
            label="Last six edges"
            className="dock wide:h-[28rem]"
          />
          <MovesBar session={session} onNew={next} ready={tables !== null}>
            <SwipeHelp />
            {finished && best !== null && (
              <Notice tone={aided ? 'plain' : count <= best ? 'good' : 'more'}>
                {aided
                  ? `Done with help in ${count} moves. Press Start over and try it again without help.`
                  : count <= best
                    ? `Done in ${count} moves. That is the fewest possible.`
                    : `Done in ${count} moves. The shortest solution has ${best}.`}
                {!simple && current?.repeat && ' You solved this one before, so it does not change your record.'}
              </Notice>
            )}
          </MovesBar>
          <PadBox>
            <MovePad rows={PAD} onMove={session.turn} disabled={locked || playing || !current} />
          </PadBox>
        </>
      }
      right={
        <>
          <Panel
            title={ask}
            aside={
              !simple && (
                <Toggle checked={settings.coach} onChange={(coach) => setSettings({ ...settings, coach })}>
                  Show my progress
                </Toggle>
              )
            }
          >
            {settings.coach ? (
              <>
                <BigNumber value={done ? 0 : (togo ?? '–')} unit={togo === 1 && !done ? 'move to go' : 'moves to go'} />
                {best !== null && <p className="mt-1.5 text-[0.86rem] text-ink-2">You started with {best} to go.</p>}
                {eo && part !== '4b' && part !== '4c' && (
                  <p className="mt-2 text-[0.92rem]">
                    {!eo.centersReady
                      ? "Green or blue is on top. Turn M or M' first. Then you can count the bad edges."
                      : eo.badTop.length + eo.badBottom.length === 0
                        ? 'All edges are good.'
                        : `Bad edges: ${eo.badTop.length} on top, ${eo.badBottom.length} on the bottom.${
                            eo.badTop.length === 3 && eo.badBottom.length === 1 ? ' This is an arrow.' : ''
                          }`}
                  </p>
                )}
              </>
            ) : (
              <p className="text-[0.88rem] text-ink-3">Your progress is hidden. You will still see a message when you are done.</p>
            )}
          </Panel>

          <Panel title={simple ? 'Need help?' : 'Stuck?'}>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-quiet"
                disabled={!tables || !now || done || playing}
                onClick={() => {
                  if (!tables || !now) return
                  help()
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
                  help()
                }}
              >
                {simple ? (revealed ? 'Hide the solution' : 'Show me the solution') : revealed ? 'Hide solutions' : 'Show solutions'}
              </button>
            </div>
            {hint && hint.at === moves.length && !done && (
              <p className="mt-3 text-[0.92rem]">
                From here, you can start with <Alg>{hint.move}</Alg>
              </p>
            )}
            {!simple && aided && !recorded && (
              <p className="mt-2 text-[0.8rem] text-ink-3">You used help, so this one does not count for your record.</p>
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
                <SolutionList title={`Shortest: ${best} moves`} solutions={simple ? solutions.best.slice(0, 1) : solutions.best} onPlay={play} />
                {!simple && <SolutionList title="One move longer" solutions={longer} onPlay={play} />}
              </div>
            )}
          </Panel>

          {!simple && (
            <Panel title="Your record for this part">
              <StatsPanel
                level={part}
                stats={stats}
                targets={TARGETS}
                onReset={() => setStats((prev) => ({ ...prev, [part]: EMPTY_STATS }))}
              />
            </Panel>
          )}
        </>
      }
    />
  )
}
