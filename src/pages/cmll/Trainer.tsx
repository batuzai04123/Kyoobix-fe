import { useCallback, useEffect, useMemo, useState } from 'react'
import { Alg, Segmented } from '../../components/Bits'
import { CornerDiagram } from '../../components/CornerDiagram'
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
  TrainerPage,
} from '../../components/trainer/Layout'
import { MovePad, type PadRow } from '../../components/trainer/parts'
import {
  CASE_BY_ID,
  CMLL_CASES,
  CMLL_GROUPS,
  GROUP_BY_ID,
  TWIST_ALGS,
  algFor,
  caseCorners,
  caseTitle,
  randomView,
  type CmllCase,
  type CmllGroupId,
} from '../../content/cmll'
import { AUF, cornersOriented, topCorners } from '../../cube/cmll'
import { STEP_MASKS, TWIST_MASK } from '../../cube/mask'
import { parseAlg } from '../../cube/moves'
import type { Puzzle } from '../../cube/puzzle'
import { readProgress } from '../../cube/whole'
import { addAnswer, caseWeight, pickWeighted, useCaseRecords, useCaseStatus } from '../../lib/cmllProgress'
import { useStored } from '../../lib/storage'
import { usePuzzle } from '../../lib/usePuzzle'
import { useSession } from '../../lib/useSession'

type Drill = 'pattern' | 'case' | 'solve' | 'twist' | 'place'
type Pool = 'groups' | 'learning'

const DRILLS: { value: Drill; label: string; intro: string }[] = [
  { value: 'pattern', label: 'Name the pattern', intro: 'Which of the eight yellow patterns is it?' },
  { value: 'twist', label: 'Two looks: twist', intro: 'Turn every corner yellow side up.' },
  { value: 'place', label: 'Two looks: place', intro: 'Yellow is up already. Put the corners in their places.' },
  { value: 'case', label: 'Name the case', intro: 'The group is given. Which case is it?' },
  { value: 'solve', label: 'Solve it in one look', intro: 'Solve all four corners with one sequence.' },
]

interface Settings {
  drill: Drill
  pool: Pool
  groups: CmllGroupId[]
}
const DEFAULTS: Settings = { drill: 'pattern', pool: 'groups', groups: ['s', 'as', 'l', 'u', 't', 'pi', 'h'] }

const PAD: PadRow[] = [
  { label: 'Used by most sequences', families: ['R', 'r', 'U', 'F'] },
  { label: 'Used by some', families: ['D', 'L', 'B', 'M'] },
]

interface Case {
  kase: CmllCase
  scramble: string[]
  shownAt: number
}
interface Answer {
  right: boolean
  ms: number
  /** Not recorded until the solver says whether they knew it. */
  open: boolean
}

/** The turns that finish this drill from the starting position. */
function solutionsFor(puzzle: Puzzle, drill: Drill, c: Case): string[][] {
  const corners = topCorners(puzzle.cube(c.scramble))
  if (!corners) return []
  if (drill === 'twist') {
    const alg = parseAlg(TWIST_ALGS.find((t) => t.group === c.kase.group)?.alg ?? '')
    for (const turn of AUF) {
      const moves = [turn, ...alg].filter(Boolean)
      const after = topCorners(puzzle.cube(c.scramble, moves))
      if (after && cornersOriented(after)) return [moves]
    }
    return []
  }
  return c.kase.algs.map((a) => algFor(puzzle, corners, a)).filter((m) => m !== null)
}

const seconds = (ms: number) => (ms / 1000).toFixed(1)

export default function Trainer() {
  const puzzle = usePuzzle()
  const [settings, setSettings] = useStored<Settings>('cmll-trainer', DEFAULTS)
  const [records, setRecords] = useCaseRecords()
  const [status, setStatus] = useCaseStatus()
  const [current, setCurrent] = useState<Case | null>(null)
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [wrongPick, setWrongPick] = useState<string | null>(null)
  const { drill, pool, groups } = settings
  const usesSet = drill === 'case' || drill === 'solve'

  const cases = useMemo(() => {
    if (drill === 'pattern') return CMLL_CASES
    if (drill === 'place') return CMLL_CASES.filter((c) => c.group === 'o')
    if (drill === 'twist') return CMLL_CASES.filter((c) => c.group !== 'o')
    if (pool === 'learning') return CMLL_CASES.filter((c) => status[c.id] === 'learning')
    return CMLL_CASES.filter((c) => groups.includes(c.group))
  }, [drill, pool, groups, status])
  const caseKey = cases.map((c) => c.id).join()

  const recordId = useCallback(
    (c: CmllCase) => (drill === 'pattern' || drill === 'twist' ? `${drill}:${c.group}` : `${drill}:${c.id}`),
    [drill],
  )

  const next = useCallback(() => {
    const list = caseKey ? caseKey.split(',').map((id) => CASE_BY_ID[id]) : []
    setAnswer(null)
    setWrongPick(null)
    if (list.length === 0) {
      setCurrent(null)
      return
    }
    setCurrent((was) => {
      const others = list.length > 1 ? list.filter((c) => c.id !== was?.kase.id) : list
      const kase = pickWeighted(others, (c) => {
        const weight = caseWeight(records[recordId(c)])
        // Patterns and twists are practised by group, so share the weight out.
        return drill === 'pattern' || drill === 'twist' ? weight / list.filter((x) => x.group === c.group).length : weight
      })
      return { kase, scramble: randomView(kase), shownAt: performance.now() }
    })
    // Records change after every answer; the next pick reads them when asked.
  }, [caseKey, drill, recordId]) // oxlint-disable-line react-hooks/exhaustive-deps

  const session = useSession({ locked: answer !== null || !current, onNew: next })
  const { moves, restart, playing } = session
  const advance = useCallback(() => {
    restart()
    next()
  }, [restart, next])
  useEffect(() => {
    // A different drill or set of cases starts with a fresh case.
    restart()
    next()
  }, [next, restart])
  useEffect(() => {
    restart()
  }, [current, restart])

  const save = useCallback(
    (right: boolean, ms: number) => {
      if (!current) return
      const id = recordId(current.kase)
      setRecords((prev) => ({ ...prev, [id]: addAnswer(prev[id], right, ms) }))
    },
    [current, recordId, setRecords],
  )
  const grade = (right: boolean) => {
    if (!current || answer) return
    const ms = performance.now() - current.shownAt
    setAnswer({ right, ms, open: false })
    save(right, ms)
  }

  /* Turning the solution on the cube answers the solving drills by itself. */
  const goalMet = useMemo(() => {
    if (!puzzle || !current || moves.length === 0) return false
    if (drill === 'pattern' || drill === 'case') return false
    const cube = puzzle.cube(current.scramble, moves)
    const p = readProgress(cube, puzzle.frames)
    if (!p.fb || !p.sb) return false
    const corners = topCorners(cube)
    return drill === 'twist' ? corners !== null && cornersOriented(corners) : p.corners
  }, [puzzle, current, moves, drill])
  useEffect(() => {
    if (!goalMet || answer || playing || !current) return
    const ms = performance.now() - current.shownAt
    setAnswer({ right: true, ms, open: false })
    save(true, ms)
  }, [goalMet, answer, playing, current, save])

  const solutions = useMemo(
    () => (puzzle && current ? solutionsFor(puzzle, drill, current) : []),
    [puzzle, current, drill],
  )
  const reveal = () => {
    if (!current || answer) return
    setAnswer({ right: false, ms: performance.now() - current.shownAt, open: true })
  }
  const settle = (knew: boolean) => {
    if (!answer) return
    save(knew, answer.ms)
    setAnswer({ ...answer, right: knew, open: false })
  }

  const mask = drill === 'pattern' || drill === 'twist' ? TWIST_MASK : STEP_MASKS.cmll
  const info = DRILLS.find((d) => d.value === drill)!
  const drillRecords = Object.entries(records).filter(([id]) => id.startsWith(`${drill}:`))
  const seen = drillRecords.reduce((n, [, r]) => n + r.seen, 0)
  const right = drillRecords.reduce((n, [, r]) => n + r.right, 0)
  const times = drillRecords.flatMap(([, r]) => r.times)
  const mean = times.length ? times.reduce((a, b) => a + b, 0) / times.length : null
  const nameOf = (id: string) => {
    const key = id.slice(drill.length + 1)
    return CASE_BY_ID[key] ? caseTitle(CASE_BY_ID[key]) : GROUP_BY_ID[key as CmllGroupId]?.name
  }

  return (
    <TrainerPage
      color="var(--color-st-yellow)"
      kicker="Step 3: CMLL"
      title="Corner trainer"
      intro={
        <>
          Both blocks are done; only the corners are left. Cases you miss come back more often. New here? Start with{' '}
          <InlineLink to="/cmll/reading-the-top">Reading the top</InlineLink>.
        </>
      }
      settings={
        <div className="flex flex-col gap-4">
          <Setting label="Drill">
            <Segmented label="Drill" value={drill} options={DRILLS} onChange={(d) => setSettings({ ...settings, drill: d })} />
          </Setting>
          {usesSet && (
            <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
              <Setting label="Cases">
                <Segmented
                  label="Which cases"
                  value={pool}
                  onChange={(p) => setSettings({ ...settings, pool: p })}
                  options={[
                    { value: 'groups', label: 'By group' },
                    { value: 'learning', label: 'The ones I marked "Learning"' },
                  ]}
                />
              </Setting>
              {pool === 'groups' && (
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Groups">
                  {CMLL_GROUPS.map((g) => {
                    const on = groups.includes(g.id)
                    return (
                      <button
                        key={g.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() =>
                          setSettings({ ...settings, groups: on ? groups.filter((x) => x !== g.id) : [...groups, g.id] })
                        }
                        className={`h-9 rounded-md border-[1.5px] px-3 text-[0.86rem] font-semibold transition-colors ${
                          on ? 'border-ink bg-st-yellow text-ink' : 'border-line bg-white text-ink-2 hover:border-ink'
                        }`}
                      >
                        {g.name}
                      </button>
                    )
                  })}
                </div>
              )}
              <p className="text-[0.88rem] text-ink-3">{cases.length} cases</p>
            </div>
          )}
        </div>
      }
      left={
        <>
          <ScrambleBar
            scramble={current?.scramble ?? null}
            waiting={
              cases.length === 0 ? (
                <>
                  No cases chosen. Pick a group above, or mark some as "Learning" in the{' '}
                  <InlineLink to="/cmll/cases">case list</InlineLink>.
                </>
              ) : (
                'Loading the cube...'
              )
            }
          />
          <CubeStage
            scramble={current?.scramble.join(' ') ?? ''}
            moves={moves}
            mask={mask}
            home="right"
            speed={3.2}
            label="Corner case"
            className="h-[24rem] wide:h-[28rem]"
          />
          <MovesBar session={session} onNew={advance} ready={cases.length > 0} newLabel="Next case">
            {answer && !answer.open && (
              <Notice tone={answer.right ? 'good' : 'more'}>
                {answer.right ? 'Right' : 'Not this time'}, {seconds(answer.ms)} seconds.
                {current && ` It was ${drill === 'pattern' || drill === 'twist' ? GROUP_BY_ID[current.kase.group].name : caseTitle(current.kase)}.`}
              </Notice>
            )}
          </MovesBar>
          {drill !== 'pattern' && drill !== 'case' && (
            <div className="rounded-xl border border-line bg-white p-4">
              <MovePad rows={PAD} onMove={session.turn} disabled={answer !== null || playing || !current} />
            </div>
          )}
        </>
      }
      right={
        <>
          <Panel title={info.intro}>
            {drill === 'pattern' && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 wide:grid-cols-2">
                {CMLL_GROUPS.map((g) => {
                  const isRight = answer && current?.kase.group === g.id
                  return (
                    <button
                      key={g.id}
                      type="button"
                      disabled={!current || answer !== null}
                      onClick={() => {
                        if (g.id !== current?.kase.group) setWrongPick(g.id)
                        grade(g.id === current?.kase.group)
                      }}
                      className={`flex items-center gap-3 rounded-lg border-[1.5px] px-3 py-2 text-left font-semibold ${
                        isRight ? 'border-st-green bg-st-green/15' : wrongPick === g.id ? 'border-st-orange bg-st-orange/15' : 'border-line enabled:hover:border-ink'
                      }`}
                    >
                      {g.name}
                      {answer && puzzle && (
                        <CornerDiagram
                          corners={caseCorners(puzzle, CMLL_CASES.find((c) => c.group === g.id)!.algs[0])}
                          yellowOnly
                          size={44}
                          label=""
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            )}
            {drill === 'case' && current && puzzle && (
              <>
                <p className="text-[0.9rem] text-ink-2">
                  Group {GROUP_BY_ID[current.kase.group].name}. {GROUP_BY_ID[current.kase.group].look} The colours may be
                  turned: compare stickers with each other.
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {CMLL_CASES.filter((c) => c.group === current.kase.group).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      disabled={answer !== null}
                      onClick={() => {
                        if (c.id !== current.kase.id) setWrongPick(c.id)
                        grade(c.id === current.kase.id)
                      }}
                      className={`flex flex-col items-center rounded-lg border-[1.5px] px-1 py-2 text-[0.8rem] font-medium ${
                        answer && c.id === current.kase.id
                          ? 'border-st-green bg-st-green/15'
                          : wrongPick === c.id
                            ? 'border-st-orange bg-st-orange/15'
                            : 'border-line enabled:hover:border-ink'
                      }`}
                    >
                      <CornerDiagram corners={caseCorners(puzzle, c.algs[0])} size={80} label={c.name} />
                      <span className="mt-1">{c.name}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
            {drill !== 'pattern' && drill !== 'case' && (
              <>
                <p className="text-[0.9rem] text-ink-2">
                  Turn it on the cube, or do it on a real one and press the button to check yourself.
                </p>
                {!answer && (
                  <button type="button" className="btn btn-primary mt-3" disabled={!current} onClick={reveal}>
                    Show the answer
                  </button>
                )}
              </>
            )}
            {answer?.open && (
              <div className="mt-3 rounded-lg bg-paper p-3">
                <p className="font-medium">
                  {current && (drill === 'twist' ? GROUP_BY_ID[current.kase.group].name : caseTitle(current.kase))}. Did you
                  know it?
                </p>
                <div className="mt-2 flex gap-2">
                  <button type="button" className="btn" onClick={() => settle(true)}>
                    Yes
                  </button>
                  <button type="button" className="btn btn-quiet" onClick={() => settle(false)}>
                    Not yet
                  </button>
                </div>
              </div>
            )}
            {answer && current && (
              <div className="mt-4 border-t border-line pt-4">
                {drill === 'pattern' ? (
                  <p className="text-[0.92rem] text-ink-2">{GROUP_BY_ID[current.kase.group].look}</p>
                ) : (
                  <SolutionList title="Solutions from this angle" solutions={solutions} onPlay={(m) => session.play(m, 'start')} />
                )}
                {(drill === 'case' || drill === 'solve') && (
                  <div className="mt-4">
                    <Segmented
                      label="Your progress on this case"
                      value={status[current.kase.id] ?? 'new'}
                      onChange={(s) => setStatus((prev) => ({ ...prev, [current.kase.id]: s }))}
                      options={[
                        { value: 'new', label: 'Not started' },
                        { value: 'learning', label: 'Learning' },
                        { value: 'known', label: 'Known' },
                      ]}
                    />
                  </div>
                )}
              </div>
            )}
          </Panel>

          <Panel title="Your record in this drill">
            {seen === 0 ? (
              <p className="text-[0.88rem] text-ink-3">Nothing answered yet.</p>
            ) : (
              <>
                <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
                  <BigNumber value={`${Math.round((100 * right) / seen)}%`} unit={`right of ${seen}`} />
                  {mean !== null && <BigNumber value={seconds(mean)} unit="seconds on average" />}
                </div>
                <details className="mt-3 text-[0.84rem]">
                  <summary className="cursor-pointer text-ink-3">Show each one</summary>
                  <table className="mt-2 w-full text-left">
                    <thead>
                      <tr className="text-ink-3">
                        <th className="py-1 font-medium">Case</th>
                        <th className="py-1 text-right font-medium">Right</th>
                        <th className="py-1 text-right font-medium">Seconds</th>
                      </tr>
                    </thead>
                    <tbody>
                      {drillRecords
                        .toSorted(([, a], [, b]) => a.right / a.seen - b.right / b.seen)
                        .map(([id, r]) => (
                          <tr key={id} className="border-t border-line">
                            <td className="py-1">{nameOf(id)}</td>
                            <td className="py-1 text-right font-mono">
                              {r.right}/{r.seen}
                            </td>
                            <td className="py-1 text-right font-mono">
                              {r.times.length ? seconds(r.times.reduce((a, b) => a + b, 0) / r.times.length) : ''}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </details>
                <button
                  type="button"
                  className="mt-3 text-[0.82rem] text-ink-3 underline"
                  onClick={() =>
                    setRecords((prev) => Object.fromEntries(Object.entries(prev).filter(([id]) => !id.startsWith(`${drill}:`))))
                  }
                >
                  Clear this record
                </button>
              </>
            )}
            {drill === 'twist' && answer && current && (
              <p className="mt-3 text-[0.86rem] text-ink-2">
                Hold it like this: {TWIST_ALGS.find((t) => t.group === current.kase.group)?.hold}{' '}
                <Alg>{TWIST_ALGS.find((t) => t.group === current.kase.group)?.alg ?? ''}</Alg>
              </p>
            )}
          </Panel>
        </>
      }
    />
  )
}
