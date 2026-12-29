import { BODY, STICKERS, type Sticker } from '../cube/isoView'

const BLACK = '#10141d'
const GREY = '#4d5563'

/** A drawing of the cube from the front-right. Stickers without a colour are dark grey. */
export function IsoCube({ color, label, className }: { color: (s: Sticker) => string | null; label: string; className?: string }) {
  return (
    <svg viewBox="-27 -31 54 62" className={className} role="img" aria-label={label}>
      <polygon points={BODY} fill={BLACK} stroke={BLACK} strokeWidth="1.6" strokeLinejoin="round" />
      {STICKERS.map((s) => (
        <polygon key={s.side + s.piece} points={s.points} fill={color(s) ?? GREY} />
      ))}
    </svg>
  )
}
