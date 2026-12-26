import { useState } from 'react'
import { BLOCKS, FACING, locatePiece, positionWords, type BlockId, type BlockState, type PieceId } from '../../cube/block'
import type { MoveStr } from '../../cube/moves'
import type { RatedStart } from '../../cube/starts'
import type { Clue, Guide } from '../../lib/useGuide'
import { Alg, Piece } from '../Bits'
import { BlockMap } from '../BlockMap'
import { Panel } from './Layout'

const TABS = ['Find the pieces', 'The plan', 'The moves']

/**
 * Teaches how a solution could have been spotted. Three clues per step, each
 * giving a little more away: which pieces, what the idea is, which turns.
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
  onTurn,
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
  onBegin: () => void
  onTurn: (moves: MoveStr[]) => void
}) {
  if (!guide) {
    return (
      <Panel title="How do I find the moves?">
        <p className="text-[0.92rem] text-ink-2">
          To join two pieces, use a turn that <strong className="text-ink">moves one of them while the other stays still</strong>.
          This guide helps you find that turn. First it shows you where to start. Then, for each step, it shows the pieces,
          the plan and the moves.
        </p>
        <button type="button" className="btn btn-primary mt-3" onClick={onBegin} disabled={!ready || busy}>
          Give me a clue
        </button>
      </Panel>
    )
  }

  const { steps, step, clue, made, next } = guide
  const current = steps[step]
  const aside = (
    <button type="button" className="text-[0.82rem] text-ink-3 underline underline-offset-2" onClick={guide.stop}>
      Close guide
    </button>
  )

  if (made === null) {
    return (
      <Panel title="How do I find the moves?" aside={aside}>
        <p className="text-[0.92rem] text-ink-2">
          Your last turn is not part of this plan. That is okay. Press Undo to go back, or make a new
          plan from here.
        </p>
        <button type="button" className="btn btn-primary mt-3" onClick={onBegin} disabled={!ready || busy}>
          Make a new plan from here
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
          starts={guide.starts}
          onLight={onLight}
          shortest={shortest}
          onDone={() => {
            onLight(null)
            guide.choose(false)
          }}
        />
      </Panel>
    )
  }

  return (
    <Panel title="How do I find the moves?" aside={aside}>
      {guide.starts.length > 0 && made === 0 && (
        <button type="button" className="mb-2.5 text-[0.84rem] text-ink-2 underline underline-offset-2" onClick={() => guide.choose(true)}>
          Why do we start here?
        </button>
      )}
      <ol className="flex flex-wrap items-center gap-1.5 text-[0.8rem]" aria-label="The plan">
        {steps.map((s, i) => (
          <li
            key={s.at}
            aria-current={i === step ? 'step' : undefined}
            className={`rounded-md border px-2 py-0.5 ${
              i === step ? 'border-ink bg-ink font-medium text-white' : i < step ? 'border-line bg-paper text-ink' : 'border-line bg-white text-ink-3'
            }`}
          >
            {i + 1}. {s.goal}
            {i < step && <span className="sr-only"> (done)</span>}
          </li>
        ))}
      </ol>

      {!current ? (
        <p className="mt-4 text-[0.95rem]">
          The block is done. Press <strong>Start over</strong> and try to do it again without the guide.
        </p>
      ) : (
        <div className="mt-4 flex flex-col gap-4 text-[0.92rem] leading-snug">
          <div className="seg self-start" role="group" aria-label="Clues">
            {TABS.map((name, i) => (
              <button key={name} type="button" aria-pressed={guide.shown === i + 1} disabled={i + 1 > clue} onClick={() => guide.show((i + 1) as Clue)}>
                {name}
              </button>
            ))}
          </div>

          <div aria-live="polite">
            {guide.shown === 1 && (
              <div className="flex items-start gap-4">
                <div className="min-w-0 flex-1">
                  <p>{current.look}</p>
                  <ul className="mt-2.5 flex flex-col gap-1.5">
                    {current.parts.map((p) => (
                      <li key={p.pieces.join()}>
                        {p.pieces.length === 1 ? (
                          <Piece id={p.pieces[0]} />
                        ) : (
                          <span className="block font-medium first-letter:uppercase">{p.name}, (already joined)</span>
                        )}
                        <span className="block text-[0.84rem] text-ink-3">{p.where}</span>
                      </li>
                    ))}
                  </ul>
                  {current.built.length > 0 && (
                    <div className="mt-3 border-t border-line pt-2.5">
                      <p className="text-[0.84rem] text-ink-2">Already joined. Keep these pieces together:</p>
                      <ul className="mt-1 flex flex-col gap-1.5">
                        {current.built.map((p) => (
                          <li key={p.pieces.join()}>
                            <span className="block font-medium first-letter:uppercase">{p.name}</span>
                            <span className="block text-[0.84rem] text-ink-3">{p.where}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                <BlockMap block={block} features={null} only={current.pieces} width={104} label={`Goal: ${current.goal}`} />
              </div>
            )}

            {guide.shown === 2 && (
              <>
                <div className="flex flex-col gap-2">
                  {current.idea.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                {current.splits.length > 0 && current.at === made && (
                  <dl className="mt-3 rounded-lg bg-paper px-3 py-2 text-[0.84rem]">
                    {current.splits.map((s) => (
                      <div key={s.name} className="flex flex-wrap items-baseline gap-x-2 py-0.5">
                        <dt className="text-ink-2">Turns that move only the {s.name}:</dt>
                        <dd>{s.families.length ? <Alg>{s.families.join(' ')}</Alg> : 'none right now'}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </>
            )}

            {guide.shown === 3 && (
              <ol className="flex flex-col gap-2.5">
                {current.turns.map((t, i) => (
                  <li
                    key={i}
                    aria-current={current.at + i === made ? 'step' : undefined}
                    className={`grid grid-cols-[2.6rem_1fr] items-baseline gap-2 ${current.at + i < made ? 'opacity-55' : ''}`}
                  >
                    <Alg>{t.move}</Alg>
                    <span>{t.why}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {clue < 3 ? (
              <button type="button" className="btn btn-primary" onClick={guide.more}>
                {clue === 1 ? 'Show the plan' : 'Show the moves'}
              </button>
            ) : (
              next && (
                <>
                  <button type="button" className="btn btn-primary" disabled={busy} onClick={() => onTurn([next.move])}>
                    Turn {next.move}
                  </button>
                  {current.at + current.turns.length - made > 1 && (
                    <button
                      type="button"
                      className="btn btn-quiet"
                      disabled={busy}
                      onClick={() => onTurn(current.turns.slice(made - current.at).map((t) => t.move))}
                    >
                      Play all turns of this step
                    </button>
                  )}
                </>
              )
            )}
          </div>
          {clue < 3 && (
            <p className="text-[0.8rem] text-ink-3">
              {clue === 1 ? current.pieces.length + current.built.flatMap((p) => p.pieces).length < 5
                  ? 'Look at the bright pieces on the cube. You will need the darker ones in a later step.'
                  : 'You need all five pieces now.' : 'The arrow shows the next turn.'} If you know the
              answer, turn the cube yourself. The guide will follow you.
            </p>
          )}
        </div>
      )}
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
function ChooseStart({
  block,
  state,
  starts,
  onLight,
  shortest,
  onDone,
}: {
  block: BlockId
  state: BlockState
  starts: readonly RatedStart[]
  onLight: (pieces: PieceId[] | null) => void
  shortest: number | null
  onDone: () => void
}) {
  const [picked, setPicked] = useState<string | null>(null)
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
                <span className={s.turns === best.turns ? 'font-semibold' : 'text-ink-2'}>{turnsText(s.turns)}</span>
              </span>
              {picked === s.name && (
                <span className="mt-2 flex flex-col gap-1.5">
                  {s.pieces.map((id) => (
                    <span key={id}>
                      <Piece id={id} />
                      <span className="block text-[0.84rem] text-ink-3">{where(id)}</span>
                    </span>
                  ))}
                  <span className="text-[0.84rem] text-ink-2">If you start here, the whole block needs {s.total} moves.</span>
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      <p className="-mt-2 text-[0.8rem] text-ink-3">Press a pair to see only its two pieces on the cube.</p>
      <p>
        {reason(starts)}
      </p>
      <p className="text-ink-2">
        This way, the whole block needs {best.total} moves.
        {shortest !== null &&
          (best.total === shortest
            ? ' That is the fewest possible.'
            : ` The shortest solution has ${shortest}, but it is usually harder to find.${
                shorter ? ` For example, starting with the ${shorter.name} needs ${shorter.total}.` : ''
              }`)}
      </p>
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
      <div>
        <button type="button" className="btn btn-primary" onClick={onDone}>
          {best.turns === 0 ? 'Show the next step' : `Start with the ${best.name}`}
        </button>
      </div>
    </div>
  )
}
