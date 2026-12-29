import { Fragment, type ReactNode } from 'react'
import { PIECE, type PieceId, type StickerColor } from '../cube/block'
import { parseAlg } from '../cube/moves'

export const STICKER_HEX: Record<StickerColor, string> = {
  red: 'var(--color-st-red)',
  orange: 'var(--color-st-orange)',
  yellow: 'var(--color-st-yellow)',
  green: 'var(--color-st-green)',
  blue: 'var(--color-st-blue)',
  white: 'var(--color-st-white)',
}

export function Sticker({ color, size = 14 }: { color: StickerColor | 'masked'; size?: number }) {
  return (
    <span
      aria-hidden
      className="inline-block shrink-0 rounded-[3px] border border-ink/35 align-[-2px]"
      style={{
        width: size,
        height: size,
        background: color === 'masked' ? 'var(--color-masked)' : STICKER_HEX[color],
      }}
    />
  )
}

/** A block piece written as its stickers plus its name. */
export function Piece({ id, short = false }: { id: PieceId; short?: boolean }) {
  const p = PIECE[id]
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-medium">
      <span className="inline-flex gap-[2px]">
        {p.colors.map((c) => (
          <Sticker key={c} color={c} />
        ))}
      </span>
      {short ? p.id : p.name}
    </span>
  )
}

/** Move notation, one chip per move so a line can wrap between moves. */
/** Moves as text. A line can break between two moves, but never inside one, and the text can be copied. */
export function Moves({ moves }: { moves: readonly string[] }) {
  return moves.map((m, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="whitespace-nowrap">{m}</span>
    </Fragment>
  ))
}

/** One move, or a whole algorithm in one box. */
export function Alg({ children, className = '' }: { children: string; className?: string }) {
  const moves = parseAlg(children)
  return (
    <span className={`alg ${moves.length > 1 ? 'alg-long' : ''} ${className}`}>
      <Moves moves={moves} />
    </span>
  )
}

export function Key({ children }: { children: ReactNode }) {
  return <kbd className="kbd">{children}</kbd>
}

type Tone = 'note' | 'tip' | 'warn'

const TONE: Record<Tone, { bar: string; title: string }> = {
  note: { bar: 'var(--color-st-blue)', title: 'Worth knowing' },
  tip: { bar: 'var(--color-st-green)', title: 'Try this' },
  warn: { bar: 'var(--color-st-orange)', title: 'Common mistake' },
}

export function Callout({ tone = 'note', title, children }: { tone?: Tone; title?: string; children: ReactNode }) {
  return (
    <aside
      className="rounded-r-lg border-l-4 bg-white px-5 py-4"
      style={{ borderLeftColor: TONE[tone].bar }}
    >
      <p className="text-[0.95rem] font-semibold">{title ?? TONE[tone].title}</p>
      <div className="mt-1 text-[0.95rem] text-ink-2 [&>*+*]:mt-2">{children}</div>
    </aside>
  )
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
