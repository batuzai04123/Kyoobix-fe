import { useEffect, useMemo, useRef, useState } from 'react'
import { SECTIONS } from '../app/curriculum'
import { BLOCKS, FB_PIECES, type BlockId, type PieceId } from '../cube/block'
import { CHUNKS, readFeatures } from '../cube/features'
import { ALL_CENTERS, CMLL_NAMES, FB_NAMES, LSE_NAMES, SB_NAMES, buildMask, fbMask } from '../cube/mask'
import { appendMove } from '../cube/moves'
import { KEY_TO_MOVE, MOVE_TO_KEY, isTypingTarget } from '../lib/keys'
import { useNear } from '../lib/useNear'
import { useTouch } from '../lib/useTouch'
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
    text: 'A 1x2x3 block on the left: the red centre, three edges and two corners. You can use any turns you like.',
    moves: 'about 7 moves with good planning',
  },
  {
    key: 'sb',
    side: 'right' as const,
    mask: buildMask({ bright: SB_NAMES, dim: [...FB_NAMES, ...ALL_CENTERS], rest: 'ignored' }),
    text: 'The same block on the right side. You use only R, r, U and M turns, so you do not break the First Block.',
    moves: 'about 13 to 15 moves',
  },
  {
    key: 'cmll',
    side: 'right' as const,
    mask: buildMask({ bright: CMLL_NAMES, dim: [...FB_NAMES, ...SB_NAMES, ...ALL_CENTERS], rest: 'ignored' }),
    text: 'The four top corners. You solve them with an algorithm that you memorise. The last six edges can move, and that is fine.',
    moves: 'about 10 moves, 42 cases',
  },
  {
    key: 'lse',
    side: 'right' as const,
    mask: buildMask({ bright: LSE_NAMES, dim: [...FB_NAMES, ...SB_NAMES, ...CMLL_NAMES, 'L', 'R'], rest: 'ignored' }),
    text: 'The last six edges and four centres. You use only M and U turns, and you need to memorise very little.',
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
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <BlockMap features={null} only={picked ? [picked] : FB_PIECES.map((p) => p.id)} onPick={setPicked} highlight={picked} width={170} />
            <p className="min-w-0 flex-1 basis-44 text-[0.86rem] leading-snug text-ink-3">
              This picture shows the block from the red side. The blue side is at the back, the green side is at the front, and white is on the bottom.
            </p>
          </div>
          <ul className="flex flex-col gap-1">
            {FB_PIECES.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={picked === p.id}
                  onClick={() => setPicked(picked === p.id ? null : p.id)}
                  className={`flex w-full flex-wrap items-baseline justify-between gap-x-3 rounded-lg px-3 py-2 text-left text-[0.92rem] transition-colors ${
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
          <p className="text-[0.84rem] text-ink-3">Choose a piece to see only that one. Choose it again to see the whole block.</p>
        </div>
      </div>
    </figure>
  )
}

/* ------------------------------------------------------------------ */
/* Lesson 2: what each turn takes with it                              */
/* ------------------------------------------------------------------ */

const TURN_NOTES: Record<string, string> = {
  U: 'No pieces of the block. The top layer is above the block.',
  R: 'No pieces of the block. The right layer is on the other side.',
  M: 'No pieces of the block. The middle slice is next to the block.',
  r: 'No pieces of the block. r turns the right layer and the middle slice, and the block is in neither of them.',
  F: 'The front pair: the green-red edge and the white-red-green corner. They stay joined.',
  B: 'The back pair: the blue-red edge and the white-red-blue corner. They stay joined.',
  D: 'The bottom row: both corners and the white-red edge between them. The two side edges do not move.',
  L: 'All five pieces. They stay joined to each other, so you can fix it with one more L turn.',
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
          <p className="text-[0.92rem] font-semibold">Turn one layer and see which pieces of the block move.</p>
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
          <div className="flex flex-wrap items-start gap-x-5 gap-y-3">
            <BlockMap features={features} width={150} />
            <div className="min-w-0 flex-1 basis-40 text-[0.92rem] leading-snug">
              {move ? (
                <>
                  <p className="font-semibold">
                    <Alg>{move}</Alg> moves:
                  </p>
                  <p className="mt-1 text-ink-2">{TURN_NOTES[move]}</p>
                </>
              ) : (
                <p className="text-ink-3">Choose a turn. Choose it again to turn it back.</p>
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
  { id: 'backPair', label: 'Back pair', text: 'A corner and the side edge above it: white-red-blue and blue-red. They move together.' },
  { id: 'frontPair', label: 'Front pair', text: 'The same shape at the front: white-red-green and green-red.' },
  { id: 'backSquare', label: 'Back square', text: 'The back pair and the bottom edge. With the red centre, this makes a 1x2x2 square.' },
  { id: 'frontSquare', label: 'Front square', text: 'The front pair and the bottom edge.' },
  { id: 'line', label: 'Bottom line', text: 'The two corners with the bottom edge between them. You add the two side edges later.' },
  { id: 'block', label: 'Whole block', text: 'A square and a pair, or a line and two edges. You get the same five pieces around the red centre.' },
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
          <div className="flex flex-wrap items-start gap-x-5 gap-y-3">
            <BlockMap features={null} only={pieces} width={150} />
            <p className="min-w-0 flex-1 basis-40 text-[0.95rem] leading-snug text-ink-2">{shape.text}</p>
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
  { title: 'Face turns', note: 'Turn one outer layer clockwise.', families: ['R', 'L', 'U', 'D', 'F', 'B'] },
  { title: 'Slice turns', note: 'Turn a middle layer. M turns like L, E like D, and S like F.', families: ['M', 'E', 'S'] },
  { title: 'Wide turns', note: 'Turn a face and the slice next to it together.', families: ['r', 'l', 'u', 'd', 'f', 'b'] },
  { title: 'Rotations', note: 'Turn the whole cube. x turns like R, y like U, and z like F.', families: ['x', 'y', 'z'] },
]

export function NotationPlayground() {
  const [raw, setRaw] = useState<string[]>([])
  const touch = useTouch()
  const mask = useMemo(() => buildMask({ rest: 'regular' }), [])
  const shown = useMemo(() => raw.reduce<string[]>(appendMove, []), [raw])
  const box = useRef<HTMLElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // The page has other lessons too. The keys belong to this cube only while the reader sees it.
      const at = box.current?.getBoundingClientRect()
      if (!at || at.bottom < 120 || at.top > window.innerHeight - 120) return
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
    <figure ref={box} className="my-8 overflow-clip rounded-xl border border-line bg-white">
      <div className="demo-grid wide:grid wide:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="demo-cube flex flex-col gap-3 p-3">
          <CubeStage scramble="" moves={raw} mask={mask} speed={2.6} onTurn={(move) => setRaw((m) => [...m, move])} wide label="Practice cube" className="wide:h-[23rem]" />
          <div className="flex flex-wrap items-center gap-2 px-1">
            <p className="min-w-0 flex-1 font-mono text-[0.98rem] font-semibold break-words">
              {shown.length ? shown.join(' ') : <span className="font-sans font-normal text-ink-3">{touch ? 'Swipe a layer, or press a move' : 'Press a move'}</span>}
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
                        className="relative min-w-[2.7rem] select-none rounded-md border border-b-2 border-line bg-white px-2 py-1.5 font-mono text-[0.92rem] font-semibold transition-colors hover:bg-paper active:translate-y-px touch:min-h-11"
                      >
                        {move}
                        {key && <span className="absolute top-0 right-1 font-sans text-[0.58rem] font-medium text-ink-3 touch:hidden">{key}</span>}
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

/** Counting all positions takes a moment of hard work, so it starts when the reader comes near. */
export function DepthChart({ block = 'fb' }: { block?: BlockId }) {
  const [box, near] = useNear<HTMLDivElement>()
  // The room is kept free, so that the text below does not jump.
  return (
    <div ref={box} className="wide-block min-h-[24rem]">
      {near && <Chart block={block} />}
    </div>
  )
}

function Chart({ block }: { block: BlockId }) {
  const { info, progress } = useSolver(block)
  const [hover, setHover] = useState<number | null>(null)
  if (!info) {
    return (
      <p className="my-6 rounded-lg bg-white px-4 py-3 text-[0.9rem] text-ink-3">
        Getting ready: counting all positions, {Math.round(progress * 100)}%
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
        How many moves does the {BLOCKS[block].name} need? (All {total.toLocaleString('en-US')} positions)
      </figcaption>
      <p className="mt-0.5 text-[0.84rem] text-ink-3">
        {block === 'fb'
          ? 'These are the shortest solutions, with red on the left and white on the bottom.'
          : 'These are the shortest solutions with only R, r, U and M turns.'}{' '}
        The average is {mean.toFixed(2)} moves, and the longest is{' '}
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
      <p className="mt-1 text-center text-[0.8rem] text-ink-3">number of moves</p>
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
