import { BLOCKS, FACING, locatePiece, type BlockId, positionWords, type PieceId, type BlockState } from '../../cube/block'
import { joinedGroups, type BlockFeatures } from '../../cube/features'
import { MOVE_TO_KEY } from '../../lib/keys'
import { EMPTY_MEMORY, MEMORY_GOAL, MEMORY_WINDOW, summarize, type MemoryRecord } from '../../lib/memoryRecord'
import { Piece } from '../Bits'

/* ------------------------------------------------------------------ */
/* On-screen move buttons                                              */
/* ------------------------------------------------------------------ */

export interface PadRow {
  label: string
  families: string[]
}

export const FB_PAD: PadRow[] = [
  { label: 'Turns that do not move the block', families: ['R', 'r', 'U', 'M'] },
  { label: 'Turns that move the block', families: ['F', 'B', 'D', 'L'] },
]

export function MovePad({
  rows = FB_PAD,
  onMove,
  disabled,
}: {
  rows?: PadRow[]
  onMove: (move: string) => void
  disabled: boolean
}) {
  return (
    <div className={`grid gap-4 ${rows.length > 1 ? 'sm:grid-cols-2' : ''}`}>
      {rows.map((row) => (
        <div key={row.label}>
          <p className="mb-1.5 text-[0.78rem] text-ink-3">{row.label}</p>
          <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${row.families.length}, minmax(0, 1fr))` }}>
            {["", "'", '2'].flatMap((suffix) =>
              row.families.map((f) => {
                const move = f + suffix
                const key = MOVE_TO_KEY[move]
                return (
                  <button
                    key={move}
                    type="button"
                    disabled={disabled}
                    onClick={() => onMove(move)}
                    className="relative rounded-md border border-b-2 border-line bg-white py-1.5 font-mono text-[0.95rem] font-semibold transition-colors select-none hover:bg-paper active:translate-y-px active:bg-paper touch:min-h-11 disabled:opacity-40"
                  >
                    {move}
                    {key && (
                      <span className="absolute top-0.5 right-1 font-sans text-[0.6rem] font-medium text-ink-3 touch:hidden">
                        {key}
                      </span>
                    )}
                  </button>
                )
              }),
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Where is every block piece right now                                */
/* ------------------------------------------------------------------ */

export function PieceFinder({
  block,
  state,
  features,
  picked,
  onHover,
}: {
  block: BlockId
  state: BlockState
  features: BlockFeatures
  picked: PieceId | null
  onHover: (id: PieceId | null) => void
}) {
  const joined = new Set(joinedGroups(features).flat())
  return (
    <ul className="divide-y divide-line text-[0.88rem]">
      {BLOCKS[block].pieces.map((p) => {
        const loc = locatePiece(state, p)
        const status = loc.solved ? 'home' : joined.has(p.id) ? 'joined' : 'loose'
        return (
          <li
            key={p.id}
            className="flex flex-wrap items-baseline justify-between gap-x-3 py-1.5 touch:py-2.5"
            onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(p.id)}
            onPointerLeave={(e) => e.pointerType === 'mouse' && onHover(null)}
            // A finger cannot hover: press once to pick, press again to let go.
            onClick={(e) => (e.nativeEvent as PointerEvent).pointerType !== 'mouse' && onHover(picked === p.id ? null : p.id)}
          >
            <Piece id={p.id} />
            <span
              className={`text-[0.8rem] font-medium ${
                status === 'home' ? 'text-st-green' : status === 'joined' ? 'text-ink' : 'text-ink-3'
              }`}
            >
              {status === 'home' ? 'in place' : status === 'joined' ? 'joined' : 'not joined'}
            </span>
            {!loc.solved && (
              <span className="w-full text-[0.82rem] text-ink-3">
                {positionWords(loc.position)}, {BLOCKS[block].color} facing {FACING[loc.sideFace]}
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/* ------------------------------------------------------------------ */
/* Level picker                                                        */
/* ------------------------------------------------------------------ */

/** Moves from solved, real-scramble difficulty, or a named drill. */
export type Level = number | 'real' | 'frontPair' | 'backPair' | 'prepare'

export function levelKey(level: Level): string {
  return String(level)
}

const FB_NOTE: Record<string, string> = {
  '1': 'One turn to solve. Find the layer that is not in place.',
  '2': 'Two turns to solve. Usually you only need to put in one piece or one pair.',
  '3': 'Try to see the answer right away. Goal: solve 9 out of 10 in three moves.',
  '4': 'Goal: solve half of these in four moves.',
  '5': 'Plan the first one or two moves. Then finish it like a 3-move or 4-move block.',
  '6': 'A little easier than most real scrambles. Plan all the moves before you turn.',
  '7': 'Most real scrambles need this many moves.',
  '8': 'A hard block. Compare your solution with the shortest ones.',
  '9': 'The hardest level. Only 823 positions need nine moves.',
  real: 'As hard as a real scramble. Most need six, seven or eight moves.',
  prepare:
    'One turn makes a square here. But do not make it right away. First, look at the last two pieces, and find one turn that makes them easy to solve.',
}

const SB_NOTE: Record<string, string> = {
  '1': 'One turn of the right layer to solve.',
  '2': 'Two turns to solve. This is rare.',
  '3': 'The pair is above its empty spot. Turn the right layer up, move the pair in, and turn the right layer down. Try to see this right away.',
  '4': 'The same as level 3, but you need one more turn first. Usually that turn moves the pair above its spot.',
  '5': 'Join the last pair, then put it in.',
  '6': 'Solve the last pair, or solve the bottom edge and a pair together.',
  '7': 'About half of a second block. Good for learning to find the next pieces while you turn.',
  real: 'As hard as in a real solve. Most need nine to twelve moves.',
  frontPair: 'Only the front pair is left to solve. You get a random position.',
  backPair: 'Only the back pair is left to solve. You get a random position.',
}
export const LEVEL_NOTE: Record<BlockId, Record<string, string>> = { fb: FB_NOTE, sb: SB_NOTE }

export function LevelPicker({
  block = 'fb',
  level,
  maxDepth,
  histogram,
  onChange,
  note,
  only,
}: {
  block?: BlockId
  level: Level
  maxDepth: number
  histogram: number[] | null
  onChange: (l: Level) => void
  /** Said in place of the level's own note. */
  note?: string
  /** Show just these levels, by name. */
  only?: readonly { value: Level; label: string }[]
}) {
  const total = histogram?.reduce((a, b) => a + b, 0) ?? 0
  const share = (d: number) => {
    if (!histogram || !total) return ''
    const pct = (100 * histogram[d]) / total
    return pct >= 1 ? `${Math.round(pct)}% of scrambles` : pct >= 0.01 ? `${pct.toFixed(2)}% of scrambles` : 'almost never in a real scramble'
  }
  const lit = block === 'fb' ? 'border-st-red bg-st-red text-white' : 'border-ink bg-st-orange text-ink'
  const named: readonly { value: Level; label: string }[] = only ?? [
    { value: 'real', label: 'Like real scrambles' },
    ...(block === 'sb'
      ? ([
          { value: 'frontPair', label: 'Last pair, front' },
          { value: 'backPair', label: 'Last pair, back' },
        ] as const)
      : ([{ value: 'prepare', label: 'Prepare the last pair' }] as const)),
  ]
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Moves from solved">
        {Array.from({ length: only ? 0 : maxDepth }, (_, i) => i + 1).map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={level === d}
            title={share(d)}
            onClick={() => onChange(d)}
            className={`size-9 rounded-md border-[1.5px] font-mono text-[0.95rem] font-semibold transition-colors ${
              level === d ? lit : 'border-line bg-white text-ink-2 hover:border-ink'
            }`}
          >
            {d}
          </button>
        ))}
        {named.map((n) => (
          <button
            key={n.value}
            type="button"
            aria-pressed={level === n.value}
            onClick={() => onChange(n.value)}
            className={`h-9 rounded-md border-[1.5px] px-3 text-[0.86rem] font-semibold transition-colors touch:min-h-11 ${
              level === n.value ? lit : 'border-line bg-white text-ink-2 hover:border-ink'
            }`}
          >
            {n.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[0.86rem] text-ink-2">
        {note ?? LEVEL_NOTE[block][levelKey(level)] ?? 'Harder than most. Plan the first pair. Then look for the next pair while you turn.'}
        {note === undefined && !only && typeof level === 'number' && histogram && <span className="text-ink-3"> ({share(level)}.)</span>}
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Statistics                                                          */
/* ------------------------------------------------------------------ */

export interface LevelStats {
  /** Extra moves over the shortest solution, newest last, unaided solves only. */
  recent: number[]
  solved: number
  aided: number
}

export type Stats = Record<string, LevelStats>

/** Add one finished solve to the record. */
export function recordSolve(stats: Stats, level: string, extra: number, aided: boolean): Stats {
  const s = stats[level] ?? EMPTY_STATS
  return {
    ...stats,
    [level]: aided
      ? { ...s, aided: s.aided + 1 }
      : { ...s, solved: s.solved + 1, recent: [...s.recent, extra].slice(-60) },
  }
}

export const EMPTY_STATS: LevelStats = { recent: [], solved: 0, aided: 0 }
const WINDOW = 20
const TARGET: Record<string, number> = { '3': 90, '4': 50 }

/** How close recent solves came to the shortest solution, for one kind of case. */
export function StatsPanel({
  level,
  stats,
  onReset,
  targets = TARGET,
}: {
  /** Name of the level or drill the numbers belong to. */
  level: string
  stats: Stats
  onReset: () => void
  targets?: Record<string, number>
}) {
  const s = stats[level] ?? EMPTY_STATS
  const recent = s.recent.slice(-WINDOW)
  const optimal = recent.filter((x) => x <= 0).length
  const rate = recent.length ? Math.round((100 * optimal) / recent.length) : null
  const extra = recent.length ? recent.reduce((a, b) => a + Math.max(0, b), 0) / recent.length : null
  const target = targets[level]
  return (
    <div>
      {recent.length === 0 ? (
        <p className="text-[0.88rem] text-ink-3">
          Solve one without help to start your record for this level.
        </p>
      ) : (
        <>
          <div className="flex items-end gap-[3px]" aria-hidden>
            {recent.map((x, i) => (
              <span
                key={i}
                title={x <= 0 ? 'Shortest possible' : `${x} more than the shortest`}
                className={`w-2.5 rounded-[2px] ${x <= 0 ? 'bg-st-green' : 'bg-st-orange'}`}
                style={{ height: 10 + Math.min(4, Math.max(0, x)) * 7 }}
              />
            ))}
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[0.86rem]">
            <div>
              <dt className="text-ink-3">Solved in the fewest moves</dt>
              <dd className="text-[1.25rem] font-semibold">
                {rate}%
                {target !== undefined && (
                  <span className={`ml-2 text-[0.8rem] font-medium ${rate !== null && rate >= target ? 'text-st-green' : 'text-ink-3'}`}>
                    goal {target}%
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-ink-3">Extra moves, average</dt>
              <dd className="text-[1.25rem] font-semibold">+{extra?.toFixed(1)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-[0.8rem] text-ink-3">
            Your last {recent.length} {recent.length === 1 ? 'solve' : 'solves'} without help at this level. Total: {s.solved} without
            help, {s.aided} with help.
          </p>
          <button type="button" className="tap mt-2 text-[0.8rem] text-ink-3 underline underline-offset-2" onClick={onReset}>
            Clear this level's record
          </button>
        </>
      )}
    </div>
  )
}

/** How the last blocks from memory went, for one kind of case. Only the first try of a case is in it. */
export function MemoryPanel({
  level,
  record,
  onReset,
  harder,
}: {
  level: string
  record: MemoryRecord
  onReset: () => void
  /** There is a harder level to go on to. */
  harder: boolean
}) {
  const s = record[level] ?? EMPTY_MEMORY
  const { tries, solved, extra, reached } = summarize(s)
  if (tries.length === 0) {
    return (
      <p className="text-[0.88rem] text-ink-3">
        Try a case from memory, without help, to start this record. Only your first try of each case counts.
      </p>
    )
  }
  return (
    <div>
      <div className="flex items-end gap-[3px]" aria-hidden>
        {tries.map((x, i) =>
          x === null ? (
            <span key={i} title="Not solved" className="size-2.5 rounded-[2px] border-[1.5px] border-ink-3" />
          ) : (
            <span
              key={i}
              title={x <= 0 ? 'Solved in the fewest moves' : `Solved, ${x} more than the shortest`}
              className={`w-2.5 rounded-[2px] ${x <= 0 ? 'bg-st-green' : 'bg-st-orange'}`}
              style={{ height: 10 + Math.min(4, Math.max(0, x)) * 7 }}
            />
          ),
        )}
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[0.86rem]">
        <div>
          <dt className="text-ink-3">Solved from memory</dt>
          <dd className="text-[1.25rem] font-semibold">
            {solved} of {tries.length}
            <span className={`ml-2 text-[0.8rem] font-medium ${reached ? 'text-st-green' : 'text-ink-3'}`}>
              goal {MEMORY_GOAL} of {MEMORY_WINDOW}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-ink-3">Extra moves, average</dt>
          <dd className="text-[1.25rem] font-semibold">{extra === null ? '–' : `+${extra.toFixed(1)}`}</dd>
        </div>
      </dl>
      {reached && (
        <p className="mt-2 text-[0.86rem] font-medium">You reached the goal for this level.{harder && ' Try the next level.'}</p>
      )}
      <p className="mt-2 text-[0.8rem] text-ink-3">
        Your last {tries.length} {tries.length === 1 ? 'case' : 'cases'} at this level, first try only. An empty box is a block
        that was not solved. Total: {s.solved} solved from memory, {s.missed} not solved, {s.aided} with help.
      </p>
      <button type="button" className="tap mt-2 text-[0.8rem] text-ink-3 underline underline-offset-2" onClick={onReset}>
        Clear this level's record
      </button>
    </div>
  )
}
