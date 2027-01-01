import { useEffect, useMemo, useState } from 'react'
import { ToolPage } from '../../app/ToolPage'
import { AlgDemo, type DemoStep } from '../../components/AlgDemo'
import { Alg, Callout } from '../../components/Bits'
import { SOLVE_STEPS, STEP_NAME, planSolve, type SolveStep } from '../../cube/coach'
import { blockCoord } from '../../cube/block'
import { lseDistance, lseFromCube } from '../../cube/lse'
import { STEP_MASKS } from '../../cube/mask'
import { countMoves, isRotation } from '../../cube/moves'
import { readAlg, tidy } from '../../cube/readAlg'
import { randomFullScramble } from '../../cube/scramble'
import { readProgress, splitSolve } from '../../cube/whole'
import { STEP_VIEW } from '../../lib/stepView'
import { useCoach } from '../../lib/useCoach'
import { usePuzzle } from '../../lib/usePuzzle'

const FIELD =
  'mt-1.5 block w-full rounded-md border-[1.5px] border-line bg-white px-3 py-2 font-mono text-[0.95rem] font-normal'

export default function Reconstruct() {
  const puzzle = usePuzzle()
  const { tools } = useCoach()
  const [scrambleText, setScrambleText] = useState('')
  const [solutionText, setSolutionText] = useState('')
  const scramble = useMemo(() => readAlg(scrambleText), [scrambleText])
  const solution = useMemo(() => readAlg(solutionText), [solutionText])
  const problem = scramble.problem ?? solution.problem

  const result = useMemo(() => {
    if (!puzzle || problem || !scramble.moves.length || !solution.moves.length) return null
    const moves = tidy(solution.moves)
    const states = Array.from({ length: moves.length + 1 }, (_, n) => puzzle.cube(scramble.moves, moves.slice(0, n)))
    const split = splitSolve(states, puzzle.frames)
    const ends = [split.fb, split.sb, split.corners, split.solved]
    let from = 0
    const parts = SOLVE_STEPS.map((step, i) => {
      const end = ends[i]
      if (end === null) return { step, moves: null, from }
      const part = { step, moves: moves.slice(from, Math.max(from, end)), from }
      from = Math.max(from, end)
      return part
    })
    const inCourseHold =
      split.fb !== null &&
      split.sb !== null &&
      readProgress(states[split.fb], puzzle.frames).fb &&
      readProgress(states[split.sb], puzzle.frames).sb &&
      ![...scramble.moves, ...moves].some(isRotation)
    return { key: `${scramble.moves.join(' ')}|${moves.join(' ')}`, moves, states, parts, rest: moves.slice(from), solved: split.solved !== null, inCourseHold }
  }, [puzzle, problem, scramble, solution])

  /* The shortest each step could have been, when the solve is held as in the course. */
  const [best, setBest] = useState<{ key: string; by: Partial<Record<SolveStep, number>> } | null>(null)
  useEffect(() => {
    if (!tools || !result?.inCourseHold) return
    let alive = true
    const start = (i: number) => [...scramble.moves, ...result.moves.slice(0, result.parts[i].from)]
    const run = async () => {
      const by: Partial<Record<SolveStep, number>> = {}
      ;[by.fb] = await tools.fb.distances([blockCoord(tools.puzzle.blockState('fb', start(0)))])
      ;[by.sb] = await tools.sb.distances([blockCoord(tools.puzzle.blockState('sb', start(1)))])
      const six = result.parts[2].moves ? lseFromCube(tools.puzzle.cube(start(3))) : null
      if (six) by.lse = lseDistance(tools.lse, '4c', six)
      if (alive) setBest({ key: result.key, by })
    }
    void run()
    return () => {
      alive = false
    }
  }, [tools, result, scramble])
  const shortest = best && best.key === result?.key ? best.by : null

  const fillExample = async () => {
    if (!tools) return
    const s = await randomFullScramble()
    const plans = await planSolve(tools, s, 'route')
    setScrambleText(s.join(' '))
    setSolutionText(plans.map((p) => `${p.moves.join(' ')} // ${STEP_NAME[p.step]}`).join('\n'))
  }

  const steps: DemoStep[] =
    result?.parts.flatMap((p) =>
      p.moves && p.moves.length > 0
        ? [{ alg: p.moves.join(' '), note: `${countMoves(p.moves)} moves.`, heading: STEP_NAME[p.step] }]
        : [],
    ) ?? []
  if (result && result.rest.length > 0) {
    steps.push({ alg: result.rest.join(' '), note: 'The rest of the moves.', heading: result.solved ? 'After the cube was solved' : 'Not finished' })
  }

  return (
    <ToolPage
      path="/solve/reconstruct"
      lead="Enter the moves of a solve. You will see where each step ends and how many moves it needed."
    >
      <div className="wide-block rounded-xl border border-line bg-white p-5">
        <label className="block text-[0.9rem] font-semibold">
          Scramble
          <input
            type="text"
            className={FIELD}
            value={scrambleText}
            onChange={(e) => setScrambleText(e.target.value)}
            spellCheck={false}
            autoComplete="off"
          />
        </label>
        <label className="mt-4 block text-[0.9rem] font-semibold">
          Solution
          <textarea
            className={`${FIELD} min-h-32`}
            value={solutionText}
            onChange={(e) => setSolutionText(e.target.value)}
            spellCheck={false}
          />
        </label>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" className="btn btn-quiet" disabled={!tools} onClick={() => void fillExample()}>
            Show an example
          </button>
          <p className="min-w-0 flex-1 basis-60 text-[0.84rem] text-ink-3">
            You can use cube rotations and wide turns. You can start with any colour. The app does not read text after //.
          </p>
        </div>
        {problem && (
          <p role="alert" className="mt-3 rounded-lg bg-st-orange/15 px-3 py-2 text-[0.92rem]">
            The app cannot read "{problem}". Write the moves like this: R U2 M' r.
          </p>
        )}
      </div>

      {result && (
        <>
          {!result.solved && (
            <Callout tone="warn" title="These moves do not solve the cube">
              <p>
                Below you can see the steps that are finished. Check the moves after the last finished step. One may be missing
                or wrong. If you turned the whole cube before you started, write that rotation (x, y or z) first.
              </p>
            </Callout>
          )}
          <figure className="overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full border-collapse text-left text-[0.94rem]">
              <thead>
                <tr className="border-b border-line text-ink-3">
                  <th className="px-2.5 py-2.5 font-medium sm:px-4">Step</th>
                  <th className="px-2.5 py-2.5 font-medium sm:px-4">Moves</th>
                  <th className="px-4 py-2.5 text-right font-medium">Count</th>
                  {shortest && <th className="px-4 py-2.5 text-right font-medium">Fewest possible</th>}
                </tr>
              </thead>
              <tbody className="[&_td]:px-2.5 [&_td]:py-2.5 sm:[&_td]:px-4 [&_tr]:border-b [&_tr]:border-line">
                {result.parts.map((p) => (
                  <tr key={p.step}>
                    <td className="whitespace-nowrap">
                      <span className="mr-2 inline-block size-2.5 rounded-[2px]" style={{ background: STEP_VIEW[p.step].color }} />
                      {STEP_NAME[p.step]}
                    </td>
                    <td>
                      {p.moves === null ? (
                        <span className="text-ink-3">not finished</span>
                      ) : p.moves.length === 0 ? (
                        <span className="text-ink-3">already done</span>
                      ) : (
                        <Alg>{p.moves.join(' ')}</Alg>
                      )}
                    </td>
                    <td className="text-right font-mono">{p.moves ? countMoves(p.moves) : ''}</td>
                    {shortest && <td className="text-right font-mono">{shortest[p.step] ?? ''}</td>}
                  </tr>
                ))}
                <tr className="font-semibold">
                  <td>Total</td>
                  <td />
                  <td className="text-right font-mono">{countMoves(result.moves)}</td>
                  {shortest && <td />}
                </tr>
              </tbody>
            </table>
          </figure>
          <p className="text-[0.88rem] text-ink-3">
            {shortest
              ? '"Fewest possible" is the shortest solution for that step, from the position you had when the step started. The app does not show this for the corners.'
              : 'If you solve with red on the left and yellow on top, without cube rotations, you can also see the fewest possible moves for each step.'}
          </p>
          {steps.length > 0 && (
            <AlgDemo
              key={result.key}
              title="Watch this solve"
              scramble={scramble.moves.join(' ')}
              steps={steps}
              mask={STEP_MASKS.full}
              home="right"
              showMap={false}
            />
          )}
        </>
      )}

      <h2>What to look for</h2>
      <ul>
        <li>
          <strong>First Block with more than 10 moves:</strong> look at the position before the last pair. Could you join that
          pair earlier?
        </li>
        <li>
          <strong>Second Block with more than 16 moves:</strong> check if you took a pair out and put it back. Also check how many
          moves you used for the bottom edge.
        </li>
        <li>
          <strong>Last six edges with more than 18 moves:</strong> check how you fixed the bad edges. Usually you can make the arrow
          in four or five moves or fewer.
        </li>
      </ul>
    </ToolPage>
  )
}
