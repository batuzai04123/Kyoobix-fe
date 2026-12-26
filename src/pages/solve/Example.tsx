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
  { value: 'route', label: 'The way you learn it here' },
  { value: 'short', label: 'The shortest for each step' },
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
        setProblem(plans.length === 0 ? 'This scramble does nothing, or it turns the whole cube (x, y or z). Try another one.' : null)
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
      lead="See how to solve any scramble, step by step, with an explanation for each part. Before you press Next, think about what you would do."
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
          {tools ? 'Solving...' : `Getting ready, ${Math.round(progress * 100)}%`}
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
      <h2>The two ways to solve</h2>
      <p>
        <strong>The way you learn it here</strong> uses the steps from the lessons. For each block, it solves the bottom edge,
        a square and the last pair. Then it uses one algorithm for the corners, and it solves the last six edges in three
        parts. You can learn to do this yourself.
      </p>
      <p>
        <strong>The shortest for each step</strong> uses the fewest possible moves for each step. In a real solve, nobody can
        find all of these, but you can get good ideas from them. It is not always the shortest full solve. Sometimes a longer
        first step makes the next step shorter.
      </p>
    </LessonPage>
  )
}
