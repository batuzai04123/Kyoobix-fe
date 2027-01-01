import { useState, type ReactNode } from 'react'
import { BLOCKS, PIECE, locatePiece, type BlockId, type BlockState, type PieceId } from '../../cube/block'
import type { MoveStr } from '../../cube/moves'
import type { Puzzle } from '../../cube/puzzle'
import { pieceTravel, placeWords, travelWords } from '../../cube/travel'
import type { Guide } from '../../lib/useGuide'
import { Alg, Piece } from '../Bits'
import { ChooseStart } from './GuidePanel'
import { InlineLink, Panel } from './Layout'

/** Where the reader is in the planning guide. */
export interface PlanView {
  /** Two looks at the cube come before the first step. */
  stage: 'find' | 'pair' | 'steps'
  /** The reader asked to see the turns of every step before this one. */
  turns: number
  /** The same for where the other pieces go. */
  travel: number
}

/**
 * A plan made by the reader, one question at a time: find the pieces, choose
 * a pair, find the turns of a step, follow the pieces that wait. Every answer
 * stays closed until the reader asks for it. At the end the cube goes back to
 * the scramble, and the reader makes the turns without the guide.
 */
export function PlanGuide({
  puzzle,
  block,
  state,
  guide,
  plan,
  onPlan,
  onLight,
  shortest,
  ready,
  busy,
  memory,
  onPlay,
  onBack,
  onAgain,
  onClose,
}: {
  puzzle: Puzzle
  block: BlockId
  state: BlockState
  guide: Guide
  plan: PlanView
  onPlan: (next: PlanView) => void
  /** Show only these pieces on the cube; null for the usual ones. */
  onLight: (pieces: PieceId[] | null) => void
  /** Fewest moves for the whole block from here. */
  shortest: number | null
  /** A position to plan from is there. */
  ready: boolean
  /** Turns are being played. */
  busy: boolean
  /** The reader turns the block from memory afterwards. */
  memory: boolean
  onPlay: (moves: MoveStr[]) => void
  /** Put the cube back to these turns. */
  onBack: (moves: MoveStr[]) => void
  /** Make a new plan from the position on the cube. */
  onAgain: () => void
  onClose: () => void
}) {
  const { steps, step, made, starts } = guide
  const { color } = BLOCKS[block]
  const aside = (
    <button type="button" className="tap text-[0.82rem] text-ink-3 underline underline-offset-2" onClick={onClose}>
      Close
    </button>
  )
  const frame = (heading: string, body: ReactNode) => (
    <Panel title="Plan this block" aside={aside}>
      <div className="flex flex-col gap-3 text-[0.92rem] leading-snug">
        <h3 className="text-[0.98rem] font-semibold">{heading}</h3>
        {body}
      </div>
    </Panel>
  )

  if (made === null) {
    return frame(
      'This turn is not in the plan',
      <>
        <p className="text-ink-2">That is okay. Press Undo to go back, or make a new plan from here.</p>
        <div>
          <button type="button" className="btn btn-primary" onClick={onAgain} disabled={!ready || busy}>
            New plan from here
          </button>
        </div>
      </>,
    )
  }

  // A turn of the plan that the reader made leads straight to the steps.
  const stage = made > 0 ? 'steps' : plan.stage
  const toSteps = () => {
    onLight(null)
    onPlan({ ...plan, stage: 'steps' })
  }

  if (stage === 'find') {
    return frame(
      '1. Find the five pieces',
      <>
        <p>
          Do this first, every time. Look for the pieces in the same order: the bottom edge, the two corners, and then the
          two side edges.
        </p>
        <FindPieces block={block} state={state} onLight={onLight} />
        <div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onLight(null)
              onPlan({ ...plan, stage: starts.length > 0 ? 'pair' : 'steps' })
            }}
          >
            Next
          </button>
        </div>
        <p className="text-[0.84rem] text-ink-3">
          The lesson <InlineLink to="/first-block/inspection">Plan before you start</InlineLink> explains this way of planning.
        </p>
      </>,
    )
  }

  if (stage === 'pair') {
    return frame(
      '2. Choose the pair to start with',
      <ChooseStart block={block} state={state} starts={starts} onLight={onLight} shortest={shortest} quiz>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" onClick={toSteps}>
            Next
          </button>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => {
              onLight(null)
              onPlan({ ...plan, stage: 'find' })
            }}
          >
            Back
          </button>
        </div>
      </ChooseStart>,
    )
  }

  const current = steps[step]
  if (!current) {
    return frame(
      '4. Do it from memory',
      <>
        <p>The block is done. This was the plan:</p>
        <ol className="flex flex-col gap-1.5">
          {steps.map((s, i) => (
            <li key={s.at} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <span>
                {i + 1}. {s.goal}
              </span>
              <Alg>{s.turns.map((t) => t.move).join(' ')}</Alg>
            </li>
          ))}
        </ol>
        <p>
          Say the moves once. Then go back to the scramble and make them without this guide.
          {memory && ' The pieces turn grey with your first turn.'}
        </p>
        <div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy}
            onClick={() => {
              onBack(guide.until(0))
              onClose()
            }}
          >
            Back to the scramble
          </button>
        </div>
      </>,
    )
  }

  /** When half of a turn like R2 is made, only the other half is left. */
  const rest = current.turns.slice(made - current.at).map((t) => t.move)
  const left = guide.half ? [guide.half, ...rest.slice(1)] : rest
  const shown = step < plan.turns
  const followed = step < plan.travel
  const back = (
    <button
      type="button"
      className="btn btn-quiet"
      disabled={busy}
      onClick={() => {
        // Back to the beginning of this step, then to the step before, then to the pairs.
        if (made > current.at) onBack(guide.until(current.at))
        else if (step > 0) onBack(guide.until(steps[step - 1].at))
        else onPlan({ ...plan, stage: starts.length > 0 ? 'pair' : 'find' })
      }}
    >
      Back
    </button>
  )

  return frame(
    `3. Plan step ${step + 1} of ${steps.length}`,
    <>
      <p>
        <strong>{current.goal}.</strong>
        {step === 0 && starts.length > 0 && !guide.follows && (
          <span className="text-ink-2"> This plan starts in a different way, because it is easier to follow here.</span>
        )}
      </p>
      <ul className="flex flex-col gap-1.5">
        {current.parts.map((p) => (
          <li key={p.pieces.join()}>
            {p.pieces.length === 1 ? <Piece id={p.pieces[0]} /> : <span className="block font-medium first-letter:uppercase">{p.name}</span>}
            <span className="block text-[0.84rem] text-ink-3 first-letter:uppercase">{p.where}</span>
          </li>
        ))}
      </ul>

      {!shown ? (
        <>
          <p>
            <strong>Find the turns for this step.</strong> Look at the cube, but do not turn it yet.
          </p>
          <details>
            <summary className="cursor-pointer font-medium">Three questions that help</summary>
            <ol className="mt-2 flex list-decimal flex-col gap-1.5 pl-5 text-ink-2">
              <li>Which piece stays still? Look at where its {color} sticker faces.</li>
              <li>Where must the other piece go? It must be next to the first piece, and its {color} sticker must face the same way.</li>
              <li>Which layer has the moving piece, but not the other one? Turn that layer.</li>
            </ol>
          </details>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={() => onPlan({ ...plan, turns: step + 1 })}>
              Show the turns
            </button>
            {back}
          </div>
        </>
      ) : (
        <>
          <ol className="flex flex-col gap-2 border-t border-line pt-3">
            {current.turns.map((t, k) => (
              <li
                key={k}
                aria-current={current.at + k === made ? 'step' : undefined}
                className={`grid grid-cols-[2.6rem_1fr] items-baseline gap-2 ${current.at + k < made ? 'opacity-55' : ''}`}
              >
                <Alg>{t.move}</Alg>
                <span>{t.why}</span>
              </li>
            ))}
          </ol>
          {current.later.length > 0 && (
            <div className="flex flex-col gap-2 border-t border-line pt-3">
              <p>
                <strong>Now follow the other pieces.</strong>{' '}
                {current.later.length === 1
                  ? 'One piece of the block is not part of this step. Where is it after these turns?'
                  : `${current.later.length} pieces of the block are not part of this step. Where are they after these turns?`}
              </p>
              {followed ? (
                <ul className="flex flex-col gap-1.5">
                  {pieceTravel(puzzle, state, left, current.later).map((t) => (
                    <li key={t.id}>
                      <Piece id={t.id} />
                      <span className="block text-[0.84rem] text-ink-3 first-letter:uppercase">{travelWords(t, color)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div>
                  <button type="button" className="btn btn-quiet" onClick={() => onPlan({ ...plan, travel: step + 1 })}>
                    Show where they go
                  </button>
                </div>
              )}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => onPlay(left)}>
              {left.length === 1 ? 'Make this turn' : 'Make these turns'}
            </button>
            {back}
          </div>
          <p className="text-[0.84rem] text-ink-3">
            The cube makes the turns, so you can check where the pieces went. You can also make the turns yourself.
          </p>
        </>
      )}
    </>,
  )
}

/** The five pieces in the order to look for them, each with the place it is in. */
function FindPieces({ block, state, onLight }: { block: BlockId; state: BlockState; onLight: (pieces: PieceId[] | null) => void }) {
  const [picked, setPicked] = useState<PieceId | null>(null)
  const { color, pieces } = BLOCKS[block]
  const [bottom, front, back, frontCorner, backCorner] = pieces.map((p) => p.id)
  return (
    <>
      <ul className="flex flex-col gap-1.5">
        {[bottom, frontCorner, backCorner, front, back].map((id) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={picked === id}
              onClick={() => {
                const off = picked === id
                setPicked(off ? null : id)
                onLight(off ? null : [id])
              }}
              className={`w-full rounded-lg border-[1.5px] px-3 py-2 text-left ${picked === id ? 'border-ink bg-paper' : 'border-line hover:border-ink'}`}
            >
              <Piece id={id} />
              <span className="block text-[0.84rem] text-ink-3 first-letter:uppercase">{placeWords(locatePiece(state, PIECE[id]), color)}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="-mt-1 text-[0.8rem] text-ink-3">Press a piece to see only that piece on the cube.</p>
    </>
  )
}
