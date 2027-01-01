import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { BLOCKS, type BlockId } from '../cube/block'
import { readFeatures } from '../cube/features'
import { blockMask, type PieceMask } from '../cube/mask'
import { parseAlg } from '../cube/moves'
import { LESSON_PACE, waitAfter } from '../lib/cubeSpeed'
import { usePuzzle } from '../lib/usePuzzle'
import { Alg } from './Bits'
import { BlockMap } from './BlockMap'
import { CubeStage } from './CubeStage'
import type { CameraSide } from './CubeView'

export interface DemoStep {
  alg: string
  note: ReactNode
  /** Heading shown above this step, when a new part of the solve starts. */
  heading?: string
}

export interface AlgDemoProps {
  title: string
  /** Moves that set the position up (applied to a solved cube). */
  scramble: string
  steps: DemoStep[]
  /** Which block the example is about: sets the greyed pieces, the camera and the diagram. */
  block?: BlockId
  mask?: PieceMask
  /** Mask that depends on how many steps are finished. */
  maskAt?: (stepsDone: number) => PieceMask
  /** Mask worked out from the position itself. */
  maskOf?: (moves: readonly string[]) => PieceMask
  home?: CameraSide
  side?: CameraSide
  /** Camera side that depends on how many steps are finished. */
  sideAt?: (stepsDone: number) => CameraSide
  /** Hide the block diagram when the demo is not about block progress. */
  showMap?: boolean
  /** Says where the example starts, instead of the moves that set it up. */
  start?: string
}

/**
 * A worked example: a cube, and a numbered list of steps that each explain
 * a few moves. The reader walks through at their own pace.
 */
export function AlgDemo({ title, scramble, steps, block = 'fb', mask, maskAt, maskOf, home = block === 'fb' ? 'left' : 'right', side, sideAt, showMap = true, start }: AlgDemoProps) {
  const puzzle = usePuzzle()
  const stepMoves = useMemo(() => steps.map((s) => parseAlg(s.alg)), [steps])
  const all = useMemo(() => stepMoves.flat(), [stepMoves])
  const ends = useMemo(() => {
    let n = 0
    return stepMoves.map((m) => (n += m.length))
  }, [stepMoves])

  const [count, setCount] = useState(0)
  const [target, setTarget] = useState(0)

  useEffect(() => {
    if (count >= target) return
    const id = window.setTimeout(() => setCount((c) => c + 1), count === 0 ? 60 : waitAfter(all[count - 1], LESSON_PACE))
    return () => window.clearTimeout(id)
  }, [count, target, all])

  const jump = (n: number) => {
    setCount(n)
    setTarget(n)
  }
  const playing = count < target
  const stepsDone = ends.filter((e) => e <= count).length
  const current = playing || stepsDone === steps.length ? Math.min(stepsDone, steps.length - 1) : stepsDone

  const moves = useMemo(() => all.slice(0, count), [all, count])
  const defaultMask = useMemo(() => blockMask(block, 'block'), [block])
  const features = useMemo(
    () => (puzzle && showMap ? readFeatures(puzzle.blockState(block, scramble, moves), puzzle.rotations, BLOCKS[block]) : null),
    [puzzle, scramble, moves, showMap, block],
  )

  return (
    <figure className="my-8 overflow-clip rounded-xl border border-line bg-white">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line px-5 py-3">
        <span className="font-semibold">{title}</span>
        <span className="text-[0.84rem] text-ink-3">
          {start ?? (
            <>
              Setup <Alg>{scramble}</Alg>
            </>
          )}
        </span>
      </figcaption>
      <div className="demo-grid wide:grid wide:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="demo-cube p-3 wide:sticky wide:top-[calc(var(--here,0rem)+1rem)] wide:self-start">
          <CubeStage
            scramble={scramble}
            moves={moves}
            pace={LESSON_PACE}
            mask={maskOf?.(moves) ?? maskAt?.(stepsDone) ?? mask ?? defaultMask}
            side={sideAt?.(stepsDone) ?? side}
            home={home}
            label={title}
            className="wide:h-[340px]"
          />
        </div>
        <div className="flex flex-col gap-4 p-4 wide:p-5 wide:pl-2">
          <ol className="flex flex-col gap-1">
            {steps.map((s, i) => {
              const done = ends[i] <= count
              const active = i === current && !(stepsDone === steps.length && !playing)
              return (
                <li key={i}>
                  {s.heading && <p className="mt-3 mb-1 px-2 text-[0.95rem] font-semibold">{s.heading}</p>}
                  <button
                    type="button"
                    onClick={() => {
                      setCount(i === 0 ? 0 : ends[i - 1])
                      setTarget(ends[i])
                    }}
                    className={`grid w-full grid-cols-[1.6rem_1fr] gap-x-2 rounded-lg px-2 py-2 text-left transition-colors hover:bg-paper ${
                      active ? 'bg-paper' : ''
                    }`}
                  >
                    <span
                      className={`mt-0.5 grid size-6 place-items-center rounded-[5px] text-[0.78rem] font-semibold ${
                        done ? 'bg-ink text-white' : 'border border-line bg-white text-ink-3'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span>
                      <Alg>{s.alg}</Alg>
                      <span className="mt-1 block text-[0.92rem] leading-snug text-ink-2">{s.note}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="mt-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn btn-primary"
              disabled={count >= all.length}
              onClick={() => setTarget(ends[Math.min(stepsDone, steps.length - 1)])}
            >
              Next step
            </button>
            <button type="button" className="btn btn-quiet" disabled={count >= all.length} onClick={() => setTarget(all.length)}>
              Play all
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              disabled={count === 0}
              onClick={() => jump(stepsDone > 0 && ends[stepsDone - 1] === count ? (ends[stepsDone - 2] ?? 0) : (ends[stepsDone - 1] ?? 0))}
            >
              Back
            </button>
            <button type="button" className="btn btn-quiet" disabled={count === 0} onClick={() => jump(0)}>
              Start over
            </button>
            {showMap && (
              <span className="ml-auto">
                <BlockMap block={block} features={features} width={120} />
              </span>
            )}
          </div>
        </div>
      </div>
    </figure>
  )
}
