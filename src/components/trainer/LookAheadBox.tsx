import type { ReactNode } from 'react'
import { bestWay, type LookAhead } from '../../cube/lookahead'
import type { MoveStr } from '../../cube/moves'
import { tidy } from '../../cube/readAlg'
import { Alg, Piece } from '../Bits'

const count = (n: number) => `${n} ${n === 1 ? 'move' : 'moves'}`

/** "U", "U and R", "U, R and M", each as a move. */
function Layers({ families, word = 'and' }: { families: readonly string[]; word?: string }) {
  return families.map((f, i) => (
    <span key={f}>
      {i > 0 && (i === families.length - 1 ? ` ${word} ` : ', ')}
      <Alg>{f}</Alg>
    </span>
  ))
}

/**
 * Before a join: three questions a person can ask at that moment, with the
 * answers for this position, and what every free turn leads to.
 */
export function LookAheadBox({ look }: { look: LookAhead }) {
  const { whole, join, later, free, useful, ways } = look
  const [direct] = ways
  const used = ways.find((w) => w.used) ?? direct
  const best = bestWay(look)
  const extra = used.first.join(' ')
  const pieces = later.length === 1 ? 'the last piece' : 'the last two pieces'

  let title = 'Does another turn first help here?'
  let answer: ReactNode
  if (extra) {
    title = `Why ${extra} first?`
    answer =
      used.total < direct.total ? (
        <>
          <Alg>{extra}</Alg> is an extra move, but the end is much easier. You need {count(used.total)}, not {direct.total}.
        </>
      ) : used.total === direct.total ? (
        <>
          Both ways need {count(used.total)}. But with <Alg>{extra}</Alg>, there is less to do after the {whole}.
        </>
      ) : (
        <>
          <Alg>{extra}</Alg> can be easier to see. But without it, you need only {count(direct.total)}.
        </>
      )
  } else if (best !== direct) {
    answer = (
      <>
        Yes. With <Alg>{best.first.join(' ')}</Alg> first, you need {count(best.total)}, not {direct.total}.
      </>
    )
  } else {
    answer = <>No. Here an extra turn does not save moves, so make the {whole} right away.</>
  }

  return (
    <details className="mt-3 rounded-lg bg-paper px-3 py-2.5" open={extra !== '' || best !== direct}>
      <summary className="cursor-pointer font-semibold">{title}</summary>
      <ol className="mt-2 flex list-decimal flex-col gap-1.5 pl-5 text-[0.86rem] leading-relaxed">
        <li>
          Which turn makes the {whole}? <Alg>{join}</Alg>
        </li>
        {free.length > 0 && (
          <li>
            Which layers can you turn before that, without moving the pieces of the {whole}? <Layers families={free} />
          </li>
        )}
        {useful.length > 0 && (
          <li>
            Which of these layers can move {pieces}? <Layers families={useful} />
            <span className="mt-0.5 flex flex-wrap gap-x-4">
              {later.map((id) => (
                <Piece key={id} id={id} />
              ))}
            </span>
          </li>
        )}
      </ol>
      <p className="mt-2.5 text-[0.86rem]">Now compare what is left after each way:</p>
      <table className="mt-1 w-full border-collapse text-left text-[0.86rem]">
        <thead>
          <tr className="border-b border-line text-ink-3">
            <th className="px-1.5 py-1 font-medium">First</th>
            <th className="px-1.5 py-1 font-medium">Then</th>
            <th className="px-1.5 py-1 text-right font-medium">Moves</th>
          </tr>
        </thead>
        <tbody className="[&_td]:px-1.5 [&_td]:py-1.5 [&_tr]:border-b [&_tr]:border-line [&_tr:last-child]:border-0">
          {ways.map((w) => (
            <tr key={w.turns.join(' ')} className={w === best ? 'bg-st-green/15 font-semibold' : ''}>
              <td>
                <Alg>{w.turns.join(' ')}</Alg>
                {w.used && <span className="block text-[0.76rem] font-normal text-ink-3">this solution</span>}
              </td>
              <td>{w.finish.length > 0 ? <Alg>{w.finish.join(' ')}</Alg> : 'done'}</td>
              <td className="text-right">{w.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2.5 text-[0.88rem]">{answer}</p>
    </details>
  )
}

/** After a finished block: the one place where another turn would have helped most. */
export function LookBack({
  look,
  moves,
  onShow,
}: {
  look: LookAhead
  /** The turns the reader made. */
  moves: readonly MoveStr[]
  onShow: (solution: MoveStr[]) => void
}) {
  const used = look.ways.find((w) => w.used) ?? look.ways[0]
  const best = bestWay(look)
  return (
    <div className="mt-3 rounded-lg border-[1.5px] border-line px-3 py-2.5 text-[0.92rem] leading-relaxed">
      <p className="font-semibold">Look back at the {look.whole}</p>
      <p className="mt-1">
        You made it with <Alg>{used.turns.join(' ')}</Alg>. Try <Alg>{best.turns.join(' ')}</Alg> next time.{' '}
        {best.finish.length > 0 ? (
          <>
            Then <Alg>{best.finish.join(' ')}</Alg> finishes the block.
          </>
        ) : (
          'Then the block is done.'
        )}{' '}
        That is {count(best.total)} from there. You used {moves.length - look.at}.
      </p>
      <button
        type="button"
        className="btn btn-quiet mt-2.5"
        onClick={() => onShow(tidy([...moves.slice(0, look.at), ...best.turns, ...best.finish]))}
      >
        Show me this way
      </button>
    </div>
  )
}
