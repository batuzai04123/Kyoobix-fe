import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Segmented } from '../../components/Bits'
import { CubeStage } from '../../components/CubeStage'
import { ScrambleInput } from '../../components/ScrambleInput'
import { InlineLink, MovesBar, Notice, PadBox, Panel, ScrambleBar, SwipeHelp, TrainerPage } from '../../components/trainer/Layout'
import { ScrambleHistory } from '../../components/trainer/ScrambleHistory'
import { FB_PAD, MovePad } from '../../components/trainer/parts'
import { Walkthrough, type WalkPart } from '../../components/trainer/Walkthrough'
import { SOLVE_STEPS, STEP_NAME, currentStep, planStep, type SolveStep } from '../../cube/coach'
import type { Travel } from '../../cube/insight'
import { STEP_MASKS } from '../../cube/mask'
import { moveArrows } from '../../cube/moveWords'
import { countMoves, parseAlg } from '../../cube/moves'
import { tidy } from '../../cube/readAlg'
import { randomFullScramble } from '../../cube/scramble'
import { follow, pathMarks, type Path } from '../../lib/follow'
import { STEP_VIEW } from '../../lib/stepView'
import { useSimple } from '../../lib/mode'
import { useScrambles } from '../../lib/scrambles'
import { useStored } from '../../lib/storage'
import { useCoach } from '../../lib/useCoach'
import { usePuzzle } from '../../lib/usePuzzle'
import { useSession } from '../../lib/useSession'

const AIM: Record<SolveStep, string> = {
  fb: 'Build the red block on the left. It has three edges and two corners. You can use any turns.',
  sb: 'Build the orange block on the right. Use only R, r, U and M turns.',
  cmll: 'Solve the four top corners. First look at the yellow pattern. Then use one or two algorithms.',
  lse: 'Use only M and U. Fix the bad edges, then solve the left and right edges, then the middle slice.',
}

/** Order of the steps; a solved cube comes after all of them. */
const rank = (s: SolveStep | null) => (s === null ? 4 : SOLVE_STEPS.indexOf(s))

/** Moves that the reader asked for. No parts when the app has no answer. */
interface Help {
  path: Path
  parts: WalkPart[]
}

const NO_ARROWS: Travel[] = []

const SHOW = { step: 'This step only', all: 'All colours' } as const

export default function Guided() {
  const puzzle = usePuzzle()
  const { tools, progress, error } = useCoach()
  const simple = useSimple()
  const [show, setShow] = useStored<keyof typeof SHOW>('guided-colours', 'step')
  const [scramble, setScramble] = useState<string[] | null>(null)
  const [help, setHelp] = useState<Help | null>(null)
  // Which step each position so far was at. Positions repeat, so remember them.
  const [seen] = useState(() => new Map<string, SolveStep | null>())

  const scrambles = useScrambles('guided')
  const { add, last, select, change } = scrambles
  const request = useRef(0)
  const place = useCallback(
    (s: string[]) => {
      seen.clear()
      setHelp(null)
      setScramble(s)
    },
    [seen],
  )
  const next = useCallback(() => {
    const id = ++request.current
    void randomFullScramble().then((s) => {
      if (id !== request.current) return
      add(s, 'solve')
      place(s)
    })
  }, [add, place])
  const session = useSession({ onNew: next, locked: !scramble })
  const { moves, restart } = session
  useEffect(() => {
    // Come back to the scramble this page was left with.
    const entry = last()
    if (entry) place(parseAlg(entry.scramble))
    else next()
  }, [last, place, next])
  useEffect(restart, [scramble, restart])

  const history = useMemo(() => {
    if (!puzzle || !scramble) return []
    return Array.from({ length: moves.length + 1 }, (_, n) => {
      const key = moves.slice(0, n).join(' ')
      let step = seen.get(key)
      if (step === undefined) {
        step = currentStep(puzzle, scramble, moves.slice(0, n))
        seen.set(key, step)
      }
      return step
    })
  }, [puzzle, scramble, moves, seen])
  const loaded = history.length > 0
  const actual = loaded ? history[history.length - 1] : 'fb'
  const solved = loaded && actual === null
  /** How many moves it took to get past each step; null if that has not happened. */
  const passed = useMemo(
    () =>
      SOLVE_STEPS.map((_, i) => {
        const n = history.findIndex((s) => rank(s) > i)
        return n < 0 ? null : n
      }),
    [history],
  )
  // Corner sequences open the blocks for a moment. Stay on the step that was
  // reached instead of jumping back every time that happens.
  const open = passed.findIndex((n) => n === null)
  const step: SolveStep | null = solved ? null : SOLVE_STEPS[open < 0 ? 3 : open]
  const result = solved && moves.length > 0 ? `solved in ${session.count}` : null
  useEffect(() => {
    const entry = last()
    if (result && entry && !entry.result) change(entry.id, { result })
  }, [result, last, change])
  const marks = useMemo(() => (help ? pathMarks(help.path) : []), [help])
  // Undo and "Start over" can go back to before the help began. Then it is closed.
  const followed = help && moves.length >= help.path.from.length ? follow(help.path, marks, moves) : null
  const helping = followed !== null && followed.made !== null && help!.parts.length > 0
  const nextTurn = helping && !session.playing ? (followed.half ?? help!.path.solution[followed.made!]) : undefined
  const opened = step !== null && rank(actual) < rank(step) && !session.playing && !helping

  const spent = useMemo(
    () =>
      SOLVE_STEPS.map((s, i) => ({
        step: s,
        count: countMoves(tidy(moves.slice(i === 0 ? 0 : (passed[i - 1] ?? moves.length), passed[i] ?? moves.length))),
        done: passed[i] !== null && (step === null || i < rank(step)),
      })),
    [passed, moves, step],
  )

  const ask = async (whole: boolean) => {
    if (!tools || !scramble) return
    const id = request.current
    const plan = await planStep(tools, [...scramble, ...moves], 'route')
    // Another scramble may have come while the solver was busy.
    if (id !== request.current) return
    const parts = plan ? (whole ? plan.chunks : plan.chunks.slice(0, 1)) : []
    setHelp({ path: { from: moves, solution: parts.flatMap((c) => c.moves) }, parts })
  }

  return (
    <TrainerPage
      color="var(--color-st-blue)"
      kicker="Full solves"
      title="Guided solve"
      intro={
        <>
          Solve a full cube. The app shows the colours that you need for each step, and you can ask for help at any time. To
          watch a solve first, open an <InlineLink to="/solve/example">example solve</InlineLink>.
        </>
      }
      left={
        <>
          <ScrambleBar scramble={scramble} waiting="Making a scramble...">
            {!simple && (
              <ScrambleHistory
                scrambles={scrambles}
                label={(e) => (e.kind === 'own' ? 'your own' : '')}
                onOpen={(e) => {
                  request.current++
                  select(e.id)
                  place(parseAlg(e.scramble))
                }}
              />
            )}
          </ScrambleBar>
          <CubeStage
            scramble={scramble?.join(' ') ?? ''}
            moves={moves}
            mask={(show === 'all' && !simple) || !step ? STEP_MASKS.full : STEP_VIEW[step].mask}
            side={step === 'fb' ? 'left' : 'right'}
            speed={3.2}
            pace={session.pace}
            arrows={nextTurn ? moveArrows(nextTurn) : NO_ARROWS}
            onTurn={session.turn}
            wide
            label="Whole cube"
            className="dock wide:h-[29rem]"
          />
          <MovesBar session={session} onNew={next} newLabel="New scramble">
            <SwipeHelp wide />
            {solved && moves.length > 0 && <Notice tone="good">Solved in {session.count} moves.</Notice>}
          </MovesBar>
          <PadBox>
            <MovePad rows={FB_PAD} onMove={session.turn} disabled={session.playing || !scramble} />
          </PadBox>
        </>
      }
      right={
        <>
          <Panel
            title="Your progress"
            aside={
              !simple && (
                <Segmented
                  label="Colours"
                  value={show}
                  onChange={setShow}
                  options={(Object.keys(SHOW) as (keyof typeof SHOW)[]).map((k) => ({ value: k, label: SHOW[k] }))}
                />
              )
            }
          >
            <ol className="flex flex-col gap-1">
              {spent.map(({ step: s, count, done }) => (
                <li
                  key={s}
                  aria-current={s === step ? 'step' : undefined}
                  className={`flex items-baseline gap-3 rounded-lg px-3 py-2 ${s === step ? 'bg-paper' : ''}`}
                >
                  <span
                    className="size-3 shrink-0 rounded-[3px]"
                    style={{ background: done || s === step ? STEP_VIEW[s].color : 'var(--color-masked)' }}
                  />
                  <span className="min-w-0 flex-1">
                    {/* The number is beside the name only, so that the text below never wraps in a new way. */}
                    <span className="flex items-baseline justify-between gap-3">
                      <span className={s === step ? 'font-semibold' : done ? '' : 'text-ink-3'}>{STEP_NAME[s]}</span>
                      <span className="text-[0.86rem] whitespace-nowrap text-ink-3">
                        {(done || (s === step && count > 0)) && `${done ? 'done, ' : ''}${count} ${count === 1 ? 'move' : 'moves'}`}
                      </span>
                    </span>
                    {s === step && <span className="mt-0.5 block text-[0.88rem] leading-snug text-ink-2">{AIM[s]}</span>}
                  </span>
                </li>
              ))}
            </ol>
            {opened && actual && (
              <p className="mt-2 text-[0.88rem] text-ink-2">
                {STEP_NAME[actual]}: not complete at the moment. This is normal in the middle of an algorithm. If you did not
                want this, press Undo.
              </p>
            )}
          </Panel>

          <Panel title="Help">
            {error ? (
              <p className="text-[0.92rem]">The solver could not start: {error}. Reload the page to try again.</p>
            ) : (
              <>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn btn-quiet" disabled={!tools || solved || session.playing} onClick={() => void ask(false)}>
                    What do I do next?
                  </button>
                  <button type="button" className="btn btn-quiet" disabled={!tools || solved || session.playing} onClick={() => void ask(true)}>
                    Explain the whole step
                  </button>
                </div>
                {!tools && <p className="mt-2 text-[0.84rem] text-ink-3">Getting ready, {Math.round(progress * 100)}%</p>}
                {help && followed && help.parts.length === 0 && followed.made !== null && (
                  <p className="mt-3 text-[0.92rem]">
                    The app cannot help in this position, because the whole cube was turned. Turn it back until the red centre
                    is on the left and the orange centre is on the right.
                  </p>
                )}
                {help && followed && help.parts.length > 0 && (
                  <Walkthrough
                    parts={help.parts}
                    path={help.path}
                    followed={followed}
                    session={session}
                    finished={
                      solved ? (
                        <strong>The cube is solved!</strong>
                      ) : (
                        <>
                          <strong>These moves are done.</strong> To go on, press "What do I do next?" above.
                        </>
                      )
                    }
                  />
                )}
              </>
            )}
          </Panel>

          {!simple && (
            <Panel title="Your own scramble">
              <ScrambleInput
                onUse={(s) => {
                  request.current++
                  add(s, 'own')
                  place(s)
                }}
              />
            </Panel>
          )}
        </>
      }
    />
  )
}
