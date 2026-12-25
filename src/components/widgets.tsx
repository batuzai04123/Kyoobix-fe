import { useEffect, useMemo, useState } from 'react'
import { SECTIONS } from '../app/curriculum'
import { BLOCKS, FB_PIECES, type BlockId, type PieceId } from '../cube/block'
import { CHUNKS, readFeatures } from '../cube/features'
import { ALL_CENTERS, CMLL_NAMES, FB_NAMES, LSE_NAMES, SB_NAMES, buildMask, fbMask } from '../cube/mask'
import { appendMove } from '../cube/moves'
import { KEY_TO_MOVE, MOVE_TO_KEY, isTypingTarget } from '../lib/keys'
import { usePuzzle } from '../lib/usePuzzle'
import { useSolver } from '../solver/client'
import { Alg, Key, Piece } from './Bits'
import { BlockMap, BlockMapLegend } from './BlockMap'
import { CubeStage } from './CubeStage'

/* ------------------------------------------------------------------ */
/* The four steps, on a solved cube                                    */
/* ------------------------------------------------------------------ */

const STEP_VIEWS = [
  {
    key: 'fb',
    side: 'left' as const,
    mask: buildMask({ bright: FB_NAMES, dim: ALL_CENTERS, rest: 'ignored' }),
    text: 'A 1x2x3 block on the left: the red centre, three edges and two corners. Built freely, with any turns you like.',
    moves: 'about 7 moves when planned well',
  },
  {
    key: 'sb',
    side: 'right' as const,
    mask: buildMask({ bright: SB_NAMES, dim: [...FB_NAMES, ...ALL_CENTERS], rest: 'ignored' }),
    text: 'The matching block on the right. Only R, r, U and M turns are used, so the first block is never disturbed.',
    moves: 'about 13 to 15 moves',
  },
  {
    key: 'cmll',
    side: 'right' as const,
    mask: buildMask({ bright: CMLL_NAMES, dim: [...FB_NAMES, ...SB_NAMES, ...ALL_CENTERS], rest: 'ignored' }),
    text: 'The four top corners, solved with one memorised sequence. The six edges left over may be scrambled by it; nobody minds.',
    moves: 'about 10 moves, 42 cases',
  },
  {
    key: 'lse',
    side: 'right' as const,
    mask: buildMask({ bright: LSE_NAMES, dim: [...FB_NAMES, ...SB_NAMES, ...CMLL_NAMES, 'L', 'R'], rest: 'ignored' }),
    text: 'The last six edges and four centres, using nothing but M and U turns. Fast, rhythmic and nearly all understanding.',
    moves: 'about 12 to 14 moves',
  },
]

export function StepsCube({ className = 'h-[22rem]' }: { className?: string }) {
  const [active, setActive] = useState(0)
  const view = STEP_VIEWS[active]
  const steps = SECTIONS.filter((s) => s.step !== null)
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="grid wide:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="p-3">
          <CubeStage scramble="" moves={NO_MOVES} mask={view.mask} side={view.side} label={`${steps[active].title} pieces`} className={className} />
        </div>
        <ol className="flex flex-col justify-center gap-1 p-4 wide:pl-1">
          {steps.map((s, i) => (
            <li key={s.key}>
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className={`grid w-full grid-cols-[2rem_1fr] gap-x-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  i === active ? 'bg-paper' : 'hover:bg-paper/60'
                }`}
              >
                <span
                  className="mt-0.5 grid size-7 place-items-center rounded-[6px] text-[0.9rem] font-bold text-white"
                  style={{ background: s.color, color: s.key === 'cmll' ? 'var(--color-ink)' : undefined }}
                >
                  {s.step}
                </span>
                <span>
                  <span className="font-semibold">{s.title}</span>
                  <span className="ml-2 text-[0.8rem] text-ink-3">{STEP_VIEWS[i].moves}</span>
                  {i === active && <span className="mt-1 block text-[0.92rem] leading-snug text-ink-2">{view.text}</span>}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

const NO_MOVES: readonly string[] = []

/* ------------------------------------------------------------------ */
/* Lesson 1: the five pieces                                           */
/* ------------------------------------------------------------------ */

export function PieceExplorer() {
  const [picked, setPicked] = useState<PieceId | null>(null)
  const mask = useMemo(() => fbMask('block', picked ? [picked, 'L'] : undefined), [picked])
  return (
    <figure className="my-8 overflow-hidden rounded-xl border border-line bg-white">
      <div className="grid wide:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="p-3">
          <CubeStage scramble="" moves={NO_MOVES} mask={mask} label="Solved First Block" className="h-[22rem]" />
        </div>
        <div className="flex flex-col gap-4 p-5 wide:pl-2">
          <div className="flex items-center gap-5">
            <BlockMap features={null} only={picked ? [picked] : FB_PIECES.map((p) => p.id)} onPick={setPicked} highlight={picked} width={170} />
            <p className="text-[0.86rem] leading-snug text-ink-3">
              The block unfolded, seen from the red side. Blue folds out at the back, green at the front, white underneath.
            </p>
          </div>
          <ul className="flex flex-col gap-1">
            {FB_PIECES.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={picked === p.id}
                  onClick={() => setPicked(picked === p.id ? null : p.id)}
                  className={`flex w-full items-baseline justify-between gap-3 rounded-lg px-3 py-2 text-left text-[0.92rem] transition-colors ${
                    picked === p.id ? 'bg-paper' : 'hover:bg-paper/60'
                  }`}
                >
                  <Piece id={p.id} />
                  <span className="text-ink-3">
                    {p.home} <span className="font-mono text-[0.84em] font-semibold">{p.id}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="text-[0.84rem] text-ink-3">Pick a piece to light only that one. Pick it again to see the whole block.</p>
        </div>
      </div>
    </figure>
  )
}

/* ------------------------------------------------------------------ */
/* Lesson 2: what each turn takes with it                              */
/* ------------------------------------------------------------------ */

const TURN_NOTES: Record<string, string> = {
  U: 'Nothing. The top layer is above the block.',
  R: 'Nothing. The right layer is the far side from the block.',
  M: 'Nothing. The middle slice runs between the two sides.',
  r: 'Nothing. r is R and the middle slice together, and neither holds a block piece.',
  F: 'The front pair: the green-red edge and the white-red-green corner. They leave together, still joined.',
  B: 'The back pair: the blue-red edge and the white-red-blue corner. They leave together, still joined.',
  D: 'The bottom row: both corners and the white-red edge between them. The two side edges stay.',
  L: 'All five pieces, but they stay in one piece and stay against the red centre. An L turn is the cheapest mistake to fix.',
}

export function TurnExplorer() {
  const puzzle = usePuzzle()
  const [move, setMove] = useState<string | null>(null)
  const moves = useMemo(() => (move ? [move] : []), [move])
  const mask = useMemo(() => fbMask('block'), [])
  const features = useMemo(() => (puzzle ? readFeatures(puzzle.fbState('', moves), puzzle.rotations) : null), [puzzle, moves])
  const families = ['U', 'R', 'M', 'r', 'F', 'B', 'D', 'L']
  return (
    <figure className="my-8 overflow-hidden rounded-xl border border-line bg-white">
      <div className="grid wide:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="p-3">
          <CubeStage scramble="" moves={moves} mask={mask} speed={2} label="First Block after one turn" className="h-[22rem]" />
        </div>
        <div className="flex flex-col gap-4 p-5 wide:pl-2">
          <p className="text-[0.92rem] font-semibold">Turn one layer of a finished block and see what leaves.</p>
          <div className="grid grid-cols-4 gap-1.5">
            {families.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={move === f}
                onClick={() => setMove(move === f ? null : f)}
                className={`rounded-md border border-b-2 py-2 font-mono text-[1rem] font-semibold transition-colors ${
                  move === f ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:bg-paper'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex items-start gap-5">
            <BlockMap features={features} width={150} />
            <div className="text-[0.92rem] leading-snug">
              {move ? (
                <>
                  <p className="font-semibold">
                    <Alg>{move}</Alg> takes with it:
                  </p>
                  <p className="mt-1 text-ink-2">{TURN_NOTES[move]}</p>
                </>
              ) : (
                <p className="text-ink-3">Choose a turn. Choose it again to put the layer back.</p>
              )}
            </div>
          </div>
          <BlockMapLegend />
        </div>
      </div>
    </figure>
  )
}

/* ------------------------------------------------------------------ */
/* Lesson 3: the shapes inside the block                               */
/* ------------------------------------------------------------------ */

const SHAPES: { id: string; label: string; text: string }[] = [
  { id: 'backPair', label: 'Back pair', text: 'A corner and the side edge above it. Two pieces that travel as one.' },
  { id: 'frontPair', label: 'Front pair', text: 'The same thing at the front: white-red-green corner and green-red edge.' },
  { id: 'backSquare', label: 'Back square', text: 'A pair plus the bottom edge: a 1x2x2. With the red centre beside it, half the block is done.' },
  { id: 'frontSquare', label: 'Front square', text: 'The front pair plus the bottom edge.' },
  { id: 'line', label: 'Bottom line', text: 'Both corners with the bottom edge between them: a 1x1x3 along the bottom. The two side edges drop in afterwards.' },
  { id: 'block', label: 'Whole block', text: 'A square and a pair, or a line and two edges. Either way: five pieces around one centre.' },
]

export function ShapeGallery() {
  const [id, setId] = useState('backPair')
  const shape = SHAPES.find((s) => s.id === id) as (typeof SHAPES)[number]
  const pieces = (CHUNKS.find((c) => c.id === id) as (typeof CHUNKS)[number]).pieces
  const mask = useMemo(() => fbMask('block', [...pieces, 'L']), [pieces])
  return (
    <figure className="my-8 overflow-hidden rounded-xl border border-line bg-white">
      <div className="grid wide:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="p-3">
          <CubeStage scramble="" moves={NO_MOVES} mask={mask} label={shape.label} className="h-[21rem]" />
        </div>
        <div className="flex flex-col gap-4 p-5 wide:pl-2">
          <div className="flex flex-wrap gap-1.5">
            {SHAPES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={s.id === id}
                onClick={() => setId(s.id)}
                className={`rounded-md border-[1.5px] px-3 py-1.5 text-[0.88rem] font-medium transition-colors ${
                  s.id === id ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="flex items-start gap-5">
            <BlockMap features={null} only={pieces} width={150} />
            <p className="text-[0.95rem] leading-snug text-ink-2">{shape.text}</p>
          </div>
        </div>
      </div>
    </figure>
  )
}

/* ------------------------------------------------------------------ */
/* Notation: a cube to try every move on                               */
/* ------------------------------------------------------------------ */

const NOTATION_GROUPS: { title: string; note: string; families: string[] }[] = [
  { title: 'Face turns', note: 'One outer layer, clockwise as you look at that face.', families: ['R', 'L', 'U', 'D', 'F', 'B'] },
  { title: 'Slice turns', note: 'A middle layer. M follows L, E follows D, S follows F.', families: ['M', 'E', 'S'] },
  { title: 'Wide turns', note: 'A face and the slice next to it, as one move.', families: ['r', 'l', 'u', 'd', 'f', 'b'] },
  { title: 'Rotations', note: 'The whole cube. x follows R, y follows U, z follows F.', families: ['x', 'y', 'z'] },
]

export function NotationPlayground() {
  const [raw, setRaw] = useState<string[]>([])
  const mask = useMemo(() => buildMask({ rest: 'regular' }), [])
  const shown = useMemo(() => raw.reduce<string[]>(appendMove, []), [raw])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || isTypingTarget(e.target)) return
      if (e.key === 'Backspace') {
        e.preventDefault()
        setRaw((m) => m.slice(0, -1))
      } else if (e.key === 'Escape') {
        setRaw([])
      } else {
        const move = KEY_TO_MOVE[e.key.toLowerCase()]
        if (move) {
          e.preventDefault()
          setRaw((m) => [...m, move])
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <figure className="my-8 overflow-hidden rounded-xl border border-line bg-white">
      <div className="grid wide:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="flex flex-col gap-3 p-3">
          <CubeStage scramble="" moves={raw} mask={mask} speed={2.6} label="Practice cube" className="h-[23rem]" />
          <div className="flex flex-wrap items-center gap-2 px-1">
            <p className="min-w-0 flex-1 font-mono text-[0.98rem] font-semibold break-words">
              {shown.length ? shown.join(' ') : <span className="font-sans font-normal text-ink-3">Press a move</span>}
            </p>
            <button type="button" className="btn btn-quiet" disabled={!raw.length} onClick={() => setRaw((m) => m.slice(0, -1))}>
              Undo <Key>⌫</Key>
            </button>
            <button type="button" className="btn btn-quiet" disabled={!raw.length} onClick={() => setRaw([])}>
              Reset <Key>Esc</Key>
            </button>
          </div>
        </div>
        <div className="flex flex-col gap-4 p-5 wide:pl-2">
          {NOTATION_GROUPS.map((g) => (
            <div key={g.title}>
              <p className="text-[0.92rem] font-semibold">
                {g.title} <span className="font-normal text-ink-3">{g.note}</span>
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {g.families.flatMap((f) =>
                  ['', "'", '2'].map((suffix) => {
                    const move = f + suffix
                    const key = MOVE_TO_KEY[move]
                    return (
                      <button
                        key={move}
                        type="button"
                        onClick={() => setRaw((m) => [...m, move])}
                        className="relative min-w-[2.7rem] rounded-md border border-b-2 border-line bg-white px-2 py-1.5 font-mono text-[0.92rem] font-semibold transition-colors hover:bg-paper active:translate-y-px"
                      >
                        {move}
                        {key && <span className="absolute top-0 right-1 font-sans text-[0.58rem] font-medium text-ink-3">{key}</span>}
                      </button>
                    )
                  }),
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </figure>
  )
}

/* ------------------------------------------------------------------ */
/* How far from solved is a random block                               */
/* ------------------------------------------------------------------ */

export function DepthChart({ block = 'fb' }: { block?: BlockId }) {
  const { info, progress } = useSolver(block)
  const [hover, setHover] = useState<number | null>(null)
  if (!info) {
    return (
      <p className="my-6 rounded-lg bg-white px-4 py-3 text-[0.9rem] text-ink-3">
        Counting every block position, {Math.round(progress * 100)}%
      </p>
    )
  }
  const total = info.histogram.reduce((a, b) => a + b, 0)
  const max = Math.max(...info.histogram)
  const mean = info.histogram.reduce((sum, n, d) => sum + n * d, 0) / total
  const pct = (n: number) => (100 * n) / total
  const fmt = (n: number) => (pct(n) >= 1 ? `${pct(n).toFixed(0)}%` : pct(n) >= 0.01 ? `${pct(n).toFixed(2)}%` : '<0.01%')
  const H = 150
  return (
    <figure className="my-8 rounded-xl border border-line bg-white p-5">
      <figcaption className="text-[0.95rem] font-semibold">
        How many moves the {BLOCKS[block].name} needs, over all {total.toLocaleString('en-US')} positions
      </figcaption>
      <p className="mt-0.5 text-[0.84rem] text-ink-3">
        {block === 'fb'
          ? 'Shortest solution for red on the left and white on the bottom.'
          : 'Shortest solution with R, r, U and M turns only, First Block left alone.'}{' '}
        Average {mean.toFixed(2)} moves, never more than{' '}
        {info.maxDepth}.
      </p>
      <div className="mt-5 flex items-end gap-[2px]" style={{ height: H + 22 }}>
        {info.histogram.map((n, d) => (
          <div
            key={d}
            className="flex h-full flex-1 cursor-default flex-col items-center justify-end"
            onMouseEnter={() => setHover(d)}
            onMouseLeave={() => setHover(null)}
          >
            <span className="mb-1 text-[0.76rem] font-medium text-ink-2">
              {hover === d ? n.toLocaleString('en-US') : pct(n) >= 1 ? fmt(n) : ''}
            </span>
            <div
              className="w-full rounded-t-[4px]"
              style={{
                height: Math.max(1, (n / max) * H),
                background: hover === d ? 'var(--color-ink)' : 'var(--color-mat-2)',
              }}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-[2px] border-t border-ink-3 pt-1.5">
        {info.histogram.map((_, d) => (
          <span key={d} className="flex-1 text-center font-mono text-[0.8rem] text-ink-2">
            {d}
          </span>
        ))}
      </div>
      <p className="mt-1 text-center text-[0.8rem] text-ink-3">moves from solved</p>
      <details className="mt-3 text-[0.84rem]">
        <summary className="cursor-pointer text-ink-3">Show the numbers</summary>
        <table className="mt-2 w-full max-w-[22rem] text-left">
          <thead>
            <tr className="text-ink-3">
              <th className="py-1 font-medium">Moves</th>
              <th className="py-1 text-right font-medium">Positions</th>
              <th className="py-1 text-right font-medium">Share</th>
            </tr>
          </thead>
          <tbody>
            {info.histogram.map((n, d) => (
              <tr key={d} className="border-t border-line">
                <td className="py-1 font-mono">{d}</td>
                <td className="py-1 text-right font-mono">{n.toLocaleString('en-US')}</td>
                <td className="py-1 text-right font-mono">{fmt(n)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
