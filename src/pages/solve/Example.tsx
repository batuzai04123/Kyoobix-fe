import { useCallback, useEffect, useState } from 'react'
import { LessonPage } from '../../app/Shell'
import { AlgDemo, type DemoStep } from '../../components/AlgDemo'
import { Segmented } from '../../components/Bits'
import { ScrambleInput } from '../../components/ScrambleInput'
import { STEP_NAME, planSolve, type CoachStyle, type StepPlan } from '../../cube/coach'
import { randomFullScramble } from '../../cube/scramble'
import { STEP_VIEW } from '../../lib/stepView'
import { useCoach } from '../../lib/useCoach'

const STYLES: { value: CoachStyle; label: string }[] = [
  { value: 'route', label: 'The way the lessons teach' },
  { value: 'short', label: 'As short as each step can be' },
]

export default function Example() {
  const { tools, progress, error } = useCoach()
  const [style, setStyle] = useState<CoachStyle>('route')
  const [scramble, setScramble] = useState<string[] | null>(null)
  const [solve, setSolve] = useState<{ key: string; plans: StepPlan[] } | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

  const fresh = useCallback(() => {
    void randomFullScramble().then(setScramble)
  }, [])
  useEffect(fresh, [fresh])

  const key = scramble ? `${style}: ${scramble.join(' ')}` : ''
  useEffect(() => {
    if (!tools || !scramble) return
    let alive = true
    planSolve(tools, scramble, style).then(
      (plans) => {
        if (!alive) return
        setProblem(plans.length === 0 ? 'This scramble is already solved, or it holds the cube a different way (x, y or z turns).' : null)
        setSolve({ key, plans })
      },
      (e: unknown) => {
        if (alive) setProblem(e instanceof Error ? e.message : String(e))
      },
    )
    return () => {
      alive = false
    }
  }, [tools, scramble, style, key])

  const plans = solve?.key === key ? solve.plans : null
  const steps: (DemoStep & { step: StepPlan['step'] })[] =
    plans?.flatMap((p) =>
      p.chunks.map((c, i) => ({
        step: p.step,
        alg: c.moves.join(' '),
        note: c.note,
        heading: i === 0 ? `${STEP_NAME[p.step]}: ${p.moves.length} moves` : undefined,
      })),
    ) ?? []
  const at = (done: number) => STEP_VIEW[steps[Math.min(done, steps.length - 1)]?.step ?? 'fb']
  const total = plans?.reduce((n, p) => n + p.moves.length, 0) ?? 0

  return (
    <LessonPage
      path="/solve/example"
      lead="Any scramble, solved step by step with a reason for every group of moves. Try to say what you would do before pressing Next."
    >
      <div className="wide-block flex flex-wrap items-end justify-between gap-4 rounded-xl border border-line bg-white p-4">
        <Segmented label="Style of solving" value={style} options={STYLES} onChange={setStyle} />
        <button type="button" className="btn btn-primary" onClick={fresh}>
          New scramble
        </button>
        <div className="w-full">
          <ScrambleInput onUse={setScramble} />
        </div>
      </div>
      {error || problem ? (
        <p>{error ?? problem}</p>
      ) : !plans || !scramble ? (
        <p className="text-ink-3">
          {tools ? 'Solving...' : `Getting the solver ready, ${Math.round(progress * 100)}%`}
        </p>
      ) : (
        <AlgDemo
          key={key}
          title={`Solved in ${total} moves`}
          scramble={scramble.join(' ')}
          steps={steps}
          maskAt={(n) => at(n).mask}
          sideAt={(n) => at(n).side}
          showMap={false}
        />
      )}
      <h2>About the two styles</h2>
      <p>
        <strong>The way the lessons teach</strong> goes bottom edge, square, last pair for each block, then one corner
        sequence, then the three parts of the last six edges. It is what you should be able to do yourself.
      </p>
      <p>
        <strong>As short as each step can be</strong> uses the fewest moves for each step on its own. Nobody finds all of
        these in a real solve, but reading them is a good way to pick up ideas. It is not the shortest solve overall: a
        longer first step sometimes makes the next one much shorter.
      </p>
    </LessonPage>
  )
}
