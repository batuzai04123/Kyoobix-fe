import { useState, type ReactNode } from 'react'
import { BLOCKS, FACING, locatePiece, positionWords, type BlockId, type BlockState, type PieceId } from '../../cube/block'
import type { MoveStr } from '../../cube/moves'
import type { RatedStart } from '../../cube/starts'
import type { Guide } from '../../lib/useGuide'
import { Alg, Piece } from '../Bits'
import { Panel } from './Layout'
import { LookAheadBox } from './LookAheadBox'

/** The whole solution, only the pair to start with, or a plan that the reader makes with some help. */
export type GuideMode = 'solution' | 'start' | 'plan'

/**
 * One solution, all of it in sight: every step with its moves and what they
 * do. The step at hand is open and explains each turn, and one button plays it.
 */
export function GuidePanel({
  block,
  state,
  guide,
  onLight,
  shortest,
  ready,
  busy,
  onBegin,
  onPlay,
  onBack,
  simple = false,
}: {
  block: BlockId
  state: BlockState | null
  guide: Guide | null
  /** Show only these pieces on the cube; null for the usual ones. */
  onLight: (pieces: PieceId[] | null) => void
  /** Fewest moves for the whole block from here. */
  shortest: number | null
  /** A position to explain is there. */
  ready: boolean
  /** Turns are being played. */
  busy: boolean
  /** Start from the position on the cube. */
  onBegin: (mode: GuideMode) => void
  onPlay: (moves: MoveStr[]) => void
  /** Put the cube back to these turns. */
  onBack: (moves: MoveStr[]) => void
  /** Offer only the two main ways to get help. The plan also answers where to start. */
  simple?: boolean
}) {
  if (!guide) {
    return (
      <Panel title="Need help?">
        <p className="text-[0.92rem] text-ink-2">
          See a full solution, with every step explained. Or plan the block yourself, with a guide that asks one question at a
          time.{!simple && ' Or see only which pair to start with.'}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" onClick={() => onBegin('solution')} disabled={!ready || busy}>
            Show me the solution
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => onBegin('plan')} disabled={!ready || busy}>
            Help me plan
          </button>
          {!simple && (
            <button type="button" className="btn btn-quiet" onClick={() => onBegin('start')} disabled={!ready || busy}>
              Where do I start?
            </button>
          )}
        </div>
      </Panel>
    )
  }

  const { steps, step, made, starts } = guide
  const aside = (
    <button type="button" className="tap text-[0.82rem] text-ink-3 underline underline-offset-2" onClick={guide.stop}>
      Close
    </button>
  )

  if (made === null) {
    return (
      <Panel title="Step by step" aside={aside}>
        <p className="text-[0.92rem] text-ink-2">
          Your last turn is not part of this solution. That is okay. Press Undo to go back, or get a new solution from here.
        </p>
        <button type="button" className="btn btn-primary mt-3" onClick={() => onBegin('solution')} disabled={!ready || busy}>
          New solution from here
        </button>
      </Panel>
    )
  }

  if (guide.choosing && state) {
    return (
      <Panel title="Where do I start?" aside={aside}>
        <ChooseStart
          block={block}
          state={state}
          starts={starts}
          onLight={onLight}
          shortest={shortest}
        >
          <div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onLight(null)
                guide.choose(false)
              }}
            >
              Show me the solution
            </button>
          </div>
        </ChooseStart>
      </Panel>
    )
  }

  const current = steps[step]
  const look = guide.looks.find((l) => l.step === step)
  const total = steps.reduce((n, s) => n + s.turns.length, 0)
  const rest = steps.flatMap((s) => s.turns.map((t) => t.move)).slice(made)
  /** When half of a turn like R2 is made, only the other half is left. */
  const ahead = (list: MoveStr[]) => (guide.half ? [guide.half, ...list.slice(1)] : list)
  /** Back to the beginning of this step, or of the one before when nothing of this one is done. */
  const backTo = current && made > current.at ? current.at : (steps[step - 1]?.at ?? 0)

  return (
    <Panel title={`Step by step: ${total} ${total === 1 ? 'move' : 'moves'}`} aside={aside}>
      {starts.length > 0 && made === 0 && !busy && (
        <p className="mb-3 text-[0.88rem] text-ink-2">
          {guide.follows ? reason(starts) : 'This solution starts in a different way, because it is easier to follow here.'}{' '}
          <button type="button" className="tap underline underline-offset-2" onClick={() => guide.choose(true)}>
            Compare the four pairs
          </button>
        </p>
      )}

      <div className="mb-3 flex flex-wrap gap-2">
        {current && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy}
            onClick={() => onPlay(ahead(current.turns.slice(made - current.at).map((t) => t.move)))}
          >
            Play step {step + 1}
          </button>
        )}
        {steps.length - step > 1 && (
          <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => onPlay(ahead(rest))}>
            Play all
          </button>
        )}
        {made > 0 && (
          <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => onBack(guide.until(backTo))}>
            Back
          </button>
        )}
      </div>

      <ol className="flex flex-col gap-1.5">
        {steps.map((s, i) => (
          <li
            key={s.at}
            aria-current={i === step ? 'step' : undefined}
            className={`rounded-lg border-[1.5px] px-3 py-2.5 leading-snug ${i === step ? 'border-ink' : 'border-line'} ${i < step ? 'bg-paper' : ''}`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <span className="text-[0.95rem] font-semibold">
                {i + 1}. {s.goal}
                {i < step && <span className="font-normal text-ink-3"> (done)</span>}
              </span>
              <Alg>{s.turns.map((t) => t.move).join(' ')}</Alg>
            </div>
            {i !== step ? (
              <p className="mt-1 text-[0.86rem] text-ink-2">{s.summary}</p>
            ) : (
              <div className="mt-2.5 text-[0.9rem]">
                <ul className="flex flex-col gap-1.5">
                  {s.parts.map((p) => (
                    <li key={p.pieces.join()}>
                      {p.pieces.length === 1 ? (
                        <Piece id={p.pieces[0]} />
                      ) : (
                        <span className="block font-medium first-letter:uppercase">{p.name} (already joined)</span>
                      )}
                      {p.pieces.length === 1 && <span className="block text-[0.84rem] text-ink-3">{p.where}</span>}
                    </li>
                  ))}
                </ul>
                <ol className="mt-2.5 flex flex-col gap-2 border-t border-line pt-2.5">
                  {s.turns.map((t, k) => (
                    <li
                      key={k}
                      aria-current={s.at + k === made ? 'step' : undefined}
                      className={`grid grid-cols-[2.6rem_1fr] items-baseline gap-2 ${s.at + k < made ? 'opacity-55' : ''}`}
                    >
                      <Alg>{t.move}</Alg>
                      <span>
                        {t.why}
                        {t.also && <span className="mt-0.5 block text-[0.82rem] text-ink-3">{t.also}</span>}
                      </span>
                    </li>
                  ))}
                </ol>
                {look && <LookAheadBox key={look.at} look={look} />}
              </div>
            )}
          </li>
        ))}
      </ol>

      <p className="mt-3 text-[0.84rem] text-ink-3">
        {current
          ? 'The arrow on the cube shows the next turn. You can also make the turns yourself, and the steps will follow you.'
          : 'The block is done. Press Start over and try to do it again without help.'}
      </p>
    </Panel>
  )
}

const turnsText = (n: number) => (n === 0 ? 'already joined' : `${n} ${n === 1 ? 'turn' : 'turns'} to join`)

/** In plain words, why the first pair of the list is a good place to start. */
function reason([best, ...others]: readonly RatedStart[]): string {
  const equal = others.filter((s) => s.turns === best.turns)
  if (best.turns === 0) return `The ${best.name} is already joined. Keep these two pieces together and build the rest around them.`
  const need = `${best.turns} ${best.turns === 1 ? 'turn' : 'turns'}`
  if (equal.length === 0) {
    const more = [...new Set(others.map((s) => s.turns))].sort().join(' or ')
    return `Start with the ${best.name}. It needs only ${need} to join. The other pairs need ${more} turns.`
  }
  const same = equal.length === 1 ? `The ${best.name} and the ${equal[0].name} both need ${need}` : `${equal.length + 1} pairs need only ${need}`
  return `${same}, so you can start with ${equal.length === 1 ? 'either one' : 'any of them'}. ${
    equal.some((s) => s.total > best.total)
      ? `This guide uses the ${best.name}, because it leads to a shorter solution here.`
      : `This guide uses the ${best.name}.`
  }`
}

/** The first decision of a block: which two pieces to join first. */
export function ChooseStart({
  block,
  state,
  starts,
  onLight,
  shortest,
  quiz = false,
  children,
}: {
  block: BlockId
  state: BlockState
  starts: readonly RatedStart[]
  onLight: (pieces: PieceId[] | null) => void
  shortest: number | null
  /** Keep the numbers back until the reader asks for them. */
  quiz?: boolean
  /** The buttons that lead on from here. */
  children: ReactNode
}) {
  const [picked, setPicked] = useState<string | null>(null)
  const [counted, setCounted] = useState(!quiz)
  const [best] = starts
  const shorter = starts.filter((s) => s.total < best.total).sort((a, b) => a.total - b.total)[0]
  const where = (id: PieceId) => {
    const at = locatePiece(state, BLOCKS[block].pieces.find((p) => p.id === id)!)
    return at.solved ? 'in place' : `${positionWords(at.position)}, ${BLOCKS[block].color} facing ${FACING[at.sideFace]}`
  }
  return (
    <div className="flex flex-col gap-4 text-[0.92rem] leading-snug">
      <p>
        A block has four pairs that you can join first. For each pair, count the turns you need to join it.{' '}
        <strong>Start with the pair that needs the fewest turns.</strong>
      </p>
      <ul className="flex flex-col gap-1.5">
        {starts.map((s) => (
          <li key={s.name}>
            <button
              type="button"
              aria-pressed={picked === s.name}
              onClick={() => {
                const off = picked === s.name
                setPicked(off ? null : s.name)
                onLight(off ? null : s.pieces)
              }}
              className={`w-full rounded-lg border-[1.5px] px-3 py-2 text-left ${picked === s.name ? 'border-ink bg-paper' : 'border-line hover:border-ink'}`}
            >
              <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-semibold first-letter:uppercase">{s.name}</span>
                {counted && <span className={s.turns === best.turns ? 'font-semibold' : 'text-ink-2'}>{turnsText(s.turns)}</span>}
              </span>
              {picked === s.name && (
                <span className="mt-2 flex flex-col gap-1.5">
                  {s.pieces.map((id) => (
                    <span key={id}>
                      <Piece id={id} />
                      <span className="block text-[0.84rem] text-ink-3">{where(id)}</span>
                    </span>
                  ))}
                  {counted && (
                    <span className="text-[0.84rem] text-ink-2">If you start here, the whole block needs {s.total} moves.</span>
                  )}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      <p className="-mt-2 text-[0.8rem] text-ink-3">Press a pair to see only its two pieces on the cube.</p>
      {counted ? (
        <>
          <p>{reason(starts)}</p>
          <p className="text-ink-2">
            This way, the whole block needs {best.total} moves.
            {shortest !== null &&
              (best.total === shortest
                ? ' That is the fewest possible.'
                : ` The shortest solution has ${shortest}, but it is usually harder to find.${
                    shorter ? ` For example, starting with the ${shorter.name} needs ${shorter.total}.` : ''
                  }`)}
          </p>
        </>
      ) : (
        <div>
          <button type="button" className="btn btn-quiet" onClick={() => setCounted(true)}>
            Show the number of turns
          </button>
        </div>
      )}
      <details>
        <summary className="cursor-pointer font-medium">How do I count the turns?</summary>
        <ol className="mt-2 flex list-decimal flex-col gap-1.5 pl-5 text-ink-2">
          <li>Look at one piece of the pair. Think of it as the piece that stays still.</li>
          <li>
            Find the spot next to it where the other piece must go. The {BLOCKS[block].color} stickers of both pieces must face
            the same way.
          </li>
          <li>Can one turn bring the other piece to that spot, without moving the first piece? Then the pair needs 1 turn.</li>
          <li>If not, think of one turn that moves only one of the two pieces. Then ask again. If it works now, the pair needs 2 turns.</li>
          <li>If you still cannot join them, look at the next pair.</li>
        </ol>
      </details>
      {children}
    </div>
  )
}
