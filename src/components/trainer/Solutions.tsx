import { useMemo, useState } from 'react'
import type { BlockId } from '../../cube/block'
import { annotateChunks } from '../../cube/annotate'
import type { Puzzle } from '../../cube/puzzle'
import type { Analysis } from '../../solver/protocol'
import { Alg } from '../Bits'

interface Entry {
  id: string
  title: string
  moves: string[]
  /** Stage names for the staged route, aligned with `stages`. */
  stages?: { label: string; moves: string[] }[]
}

/**
 * Every shortest solution, a few that are one move longer, and the staged
 * route from the lessons. Picking one explains it move by move.
 */
export function Solutions({
  block = 'fb',
  analysis,
  puzzle,
  scramble,
  onPlay,
  onExplain,
  few = false,
}: {
  block?: BlockId
  analysis: Analysis
  puzzle: Puzzle
  scramble: string[]
  onPlay: (moves: string[]) => void
  /** Walk through a solution with clues, when the page offers that. */
  onExplain?: (moves: string[]) => void
  /** Only one of each kind, and the way of the lessons first. */
  few?: boolean
}) {
  const shortest = analysis.solutions.filter((s) => s.moves.length === analysis.distance).slice(0, few ? 1 : undefined)
  const longer = few ? [] : analysis.solutions.filter((s) => s.moves.length > analysis.distance).slice(0, 4)
  const entries: Entry[] = [
    ...shortest.map((s, i) => ({ id: `s${i}`, title: '', moves: s.moves })),
    ...longer.map((s, i) => ({ id: `l${i}`, title: '', moves: s.moves })),
  ]
  const all: Entry[] = analysis.routes.map((r) => ({ id: r.id, title: r.name, moves: r.stages.flatMap((s) => s.moves), stages: r.stages }))
  const routes = few ? all.toSorted((a, b) => a.moves.length - b.moves.length).slice(0, 1) : all
  const [open, setOpen] = useState<string | null>((few ? routes[0] : entries[0])?.id ?? null)

  const row = (e: Entry) => (
    <SolutionRow
      key={e.id}
      block={block}
      entry={e}
      open={open === e.id}
      onToggle={() => setOpen(open === e.id ? null : e.id)}
      puzzle={puzzle}
      scramble={scramble}
      onPlay={onPlay}
      onExplain={onExplain}
    />
  )

  return (
    <div className={`flex gap-5 ${few ? 'flex-col-reverse' : 'flex-col'}`}>
      <section>
        <h3 className="text-[0.95rem] font-semibold">
          Shortest: {analysis.distance} {analysis.distance === 1 ? 'move' : 'moves'}
        </h3>
        {!few && <p className="text-[0.8rem] text-ink-3">The easiest ones to turn are first.</p>}
        <ul className="mt-2 flex flex-col gap-1">{entries.slice(0, shortest.length).map(row)}</ul>
      </section>
      {longer.length > 0 && (
        <section>
          <h3 className="text-[0.95rem] font-semibold">One move longer</h3>
          <p className="text-[0.8rem] text-ink-3">These can be easier to find or to turn.</p>
          <ul className="mt-2 flex flex-col gap-1">{entries.slice(shortest.length).map(row)}</ul>
        </section>
      )}
      {routes.length > 0 && (
        <section>
          <h3 className="text-[0.95rem] font-semibold">The step-by-step way</h3>
          <p className="text-[0.8rem] text-ink-3">First the bottom edge, then a square, then the last pair. This is how the lessons teach it.</p>
          <ul className="mt-2 flex flex-col gap-1">{routes.map(row)}</ul>
        </section>
      )}
    </div>
  )
}

function SolutionRow({
  block,
  entry,
  open,
  onToggle,
  puzzle,
  scramble,
  onPlay,
  onExplain,
}: {
  block: BlockId
  entry: Entry
  open: boolean
  onToggle: () => void
  puzzle: Puzzle
  scramble: string[]
  onPlay: (moves: string[]) => void
  onExplain?: (moves: string[]) => void
}) {
  const chunks = useMemo(
    () => (open && !entry.stages ? annotateChunks(puzzle, scramble, entry.moves, block) : []),
    [open, block, entry, puzzle, scramble],
  )
  return (
    <li className={`rounded-lg border ${open ? 'border-ink bg-white' : 'border-line bg-white'}`}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-2 px-3 py-2 text-left">
        <span className="flex-1">
          {entry.title && <span className="mb-1 block text-[0.84rem] font-medium">{entry.title}</span>}
          <Alg>{entry.moves.join(' ')}</Alg>
        </span>
        <span className="shrink-0 text-[0.78rem] text-ink-3">{entry.moves.length} moves</span>
      </button>
      {open && (
        <div className="border-t border-line px-3 py-3">
          <ol className="flex flex-col gap-2 text-[0.88rem]">
            {entry.stages
              ? entry.stages.map((s, i) => (
                  <li key={i} className="grid grid-cols-[6.5rem_1fr] items-baseline gap-2">
                    <span className="font-medium">{s.label}</span>
                    <span>{s.moves.length ? <Alg>{s.moves.join(' ')}</Alg> : <span className="text-ink-3">already done</span>}</span>
                  </li>
                ))
              : chunks.map((c, i) => (
                  <li key={i} className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <Alg>{c.moves.join(' ')}</Alg>
                    <span className="text-ink-2">{c.note || 'Gets the next step ready'}</span>
                  </li>
                ))}
          </ol>
          <div className="mt-3 flex flex-wrap gap-2">
            {onExplain && (
              <button type="button" className="btn btn-primary" onClick={() => onExplain(entry.moves)}>
                Explain this solution
              </button>
            )}
            <button type="button" className={`btn ${onExplain ? 'btn-quiet' : 'btn-primary'}`} onClick={() => onPlay(entry.moves)}>
              Show it on the cube
            </button>
          </div>
        </div>
      )}
    </li>
  )
}
