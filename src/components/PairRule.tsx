import { LAST_PAIRS, seenKey, seenWords, type PairId, type Seen } from '../content/lastPair'
import type { Sticker } from '../cube/isoView'
import { Alg, STICKER_HEX } from './Bits'
import { IsoCube } from './IsoCube'

/** Where the joined pair is in the pictures, and the two corners to look at. */
const DRAWN: Record<PairId, { pair: string[]; colors: Partial<Record<Sticker['side'], string>>; corners: string[] }> = {
  front: { pair: ['UFL', 'UF'], colors: { U: STICKER_HEX.green, F: STICKER_HEX.orange }, corners: ['UFR', 'DFR'] },
  back: { pair: ['UBL', 'UB'], colors: { U: STICKER_HEX.blue }, corners: ['UFL', 'UFR'] },
}

/** The joined pair and the two corners. Their stickers are light, and yellow where yellow can be seen. */
function SeenPicture({ pair, seen }: { pair: PairId; seen: Seen }) {
  const { pair: joined, colors, corners } = DRAWN[pair]
  const color = ({ side, piece }: Sticker) => {
    if (joined.includes(piece)) return colors[side] ?? null
    const k = corners.indexOf(piece)
    return k < 0 ? null : seen[k] === side ? STICKER_HEX.yellow : '#e3e7ee'
  }
  return <IsoCube color={color} label={`Yellow: ${seenWords(seen)}`} className="h-20 w-full" />
}

/** The two-corner rule in pictures: three ways to put the pair in, each with everything that the two corners can show. */
export function PairRule({ pair, here }: { pair: PairId; /** The picture to mark. */ here?: Seen }) {
  return (
    <div className="@container">
      <ul className="flex flex-col gap-4">
        {LAST_PAIRS[pair].ways.map((way) => (
          <li key={way.alg} className="grid items-center gap-x-4 gap-y-2 border-t border-line pt-3 @lg:grid-cols-[10rem_1fr]">
            <span>
              <Alg>{way.alg}</Alg>
            </span>
            <div className="grid grid-cols-3 gap-2">
              {way.seen.map((seen) => (
                <div
                  key={seenKey(seen)}
                  className={`rounded-lg border-[1.5px] py-1.5 text-center ${
                    here && seenKey(seen) === seenKey(here) ? 'border-st-green bg-st-green/15' : 'border-transparent'
                  }`}
                >
                  <SeenPicture pair={pair} seen={seen} />
                  <p className="mt-1 text-[0.8rem] text-ink-2">{seenWords(seen)}</p>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
