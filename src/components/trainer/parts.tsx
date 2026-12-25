import { BLOCKS, FACE_WORD, locatePiece, type BlockId, positionWords, type PieceId, type BlockState } from '../../cube/block'
import { joinedGroups, type BlockFeatures } from '../../cube/features'
import { MOVE_TO_KEY } from '../../lib/keys'
import { Piece } from '../Bits'

/* ------------------------------------------------------------------ */
/* On-screen move buttons                                              */
/* ------------------------------------------------------------------ */

export interface PadRow {
  label: string
  families: string[]
}

export const FB_PAD: PadRow[] = [
  { label: 'Free once the block is built', families: ['R', 'r', 'U', 'M'] },
  { label: 'Touch the block', families: ['F', 'B', 'D', 'L'] },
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
                    className="relative rounded-md border border-b-2 border-line bg-white py-1.5 font-mono text-[0.95rem] font-semibold transition-colors hover:bg-paper active:translate-y-px disabled:opacity-40"
                  >
                    {move}
                    {key && (
                      <span className="absolute top-0.5 right-1 font-sans text-[0.6rem] font-medium text-ink-3">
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
  onHover,
}: {
  block: BlockId
  state: BlockState
  features: BlockFeatures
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
            className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 py-1.5"
            onMouseEnter={() => onHover(p.id)}
            onMouseLeave={() => onHover(null)}
          >
            <Piece id={p.id} />
            <span
              className={`text-[0.8rem] font-medium ${
                status === 'home' ? 'text-st-green' : status === 'joined' ? 'text-ink' : 'text-ink-3'
              }`}
            >
              {status}
            </span>
            {!loc.solved && (
              <span className="col-span-2 text-[0.82rem] text-ink-3">
                {positionWords(loc.position)}, {BLOCKS[block].color} facing {FACE_WORD[loc.sideFace]}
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
export type Level = number | 'real' | 'frontPair' | 'backPair'

export function levelKey(level: Level): string {
  return String(level)
}

const FB_NOTE: Record<string, string> = {
  '1': 'One turn from done. Learn to see which face is off.',
  '2': 'Two turns. Usually one piece or pair to slide in.',
  '3': 'The size of a framework: aim to see these instantly. Target: 9 of 10 solved in three moves.',
  '4': 'Still a framework. Target: half of them solved in four moves.',
  '5': 'Past the frameworks: plan the first move or two, then finish from memory.',
  '6': 'A fairly lucky real scramble. Plan the whole thing before turning.',
  '7': 'The most common distance for a real scramble.',
  '8': 'A hard block. Compare your plan with the shortest ones.',
  '9': 'The worst that can happen: only 823 positions need nine moves.',
  real: 'Positions as hard as real scrambles are: mostly six, seven or eight moves.',
}

const SB_NOTE: Record<string, string> = {
  '1': 'One right-side turn from done.',
  '2': 'Rare: two turns from done.',
  '3': 'A pair waiting above its gap: right side up, slide it in, right side down. See it instantly.',
  '4': 'The same insert with one turn first, usually to line the pair up.',
  '5': 'Join the last pair, then insert it.',
  '6': 'Find the last pair, or the bottom edge and a pair in one go.',
  '7': 'About half a second block. Good for practising lookahead.',
  real: 'What you meet after a real first block: mostly nine to twelve moves.',
  frontPair: 'Everything home except the front pair. Every one of its positions, at random.',
  backPair: 'Everything home except the back pair. Every one of its positions, at random.',
}
export const LEVEL_NOTE: Record<BlockId, Record<string, string>> = { fb: FB_NOTE, sb: SB_NOTE }

export function LevelPicker({
  block = 'fb',
  level,
  maxDepth,
  histogram,
  onChange,
}: {
  block?: BlockId
  level: Level
  maxDepth: number
  histogram: number[] | null
  onChange: (l: Level) => void
}) {
  const total = histogram?.reduce((a, b) => a + b, 0) ?? 0
  const share = (d: number) => {
    if (!histogram || !total) return ''
    const pct = (100 * histogram[d]) / total
    return pct >= 1 ? `${Math.round(pct)}% of scrambles` : pct >= 0.01 ? `${pct.toFixed(2)}% of scrambles` : 'almost never in a real scramble'
  }
  const lit = block === 'fb' ? 'border-st-red bg-st-red text-white' : 'border-ink bg-st-orange text-ink'
  const named: { value: Level; label: string }[] = [
    { value: 'real', label: 'Like real scrambles' },
    ...(block === 'sb'
      ? ([
          { value: 'frontPair', label: 'Last pair, front' },
          { value: 'backPair', label: 'Last pair, back' },
        ] as const)
      : []),
  ]
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Moves from solved">
        {Array.from({ length: maxDepth }, (_, i) => i + 1).map((d) => (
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
            className={`h-9 rounded-md border-[1.5px] px-3 text-[0.86rem] font-semibold transition-colors ${
              level === n.value ? lit : 'border-line bg-white text-ink-2 hover:border-ink'
            }`}
          >
            {n.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[0.86rem] text-ink-2">
        {LEVEL_NOTE[block][levelKey(level)] ?? 'Harder than most. Plan the first pair, then look for the next while you turn.'}
        {typeof level === 'number' && histogram && <span className="text-ink-3"> ({share(level)}.)</span>}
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
          Solve a case without help and your record for this level starts here.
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
              <dt className="text-ink-3">Shortest possible</dt>
              <dd className="text-[1.25rem] font-semibold">
                {rate}%
                {target !== undefined && (
                  <span className={`ml-2 text-[0.8rem] font-medium ${rate !== null && rate >= target ? 'text-st-green' : 'text-ink-3'}`}>
                    target {target}%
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
            Last {recent.length} unaided {recent.length === 1 ? 'solve' : 'solves'} at this level. {s.solved} in total,{' '}
            {s.aided} more with help.
          </p>
          <button type="button" className="mt-2 text-[0.8rem] text-ink-3 underline underline-offset-2" onClick={onReset}>
            Clear this level's record
          </button>
        </>
      )}
    </div>
  )
}
