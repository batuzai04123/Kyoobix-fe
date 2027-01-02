import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Alg, Moves, STICKER_HEX, Segmented } from '../../components/Bits'
import { CubeStage } from '../../components/CubeStage'
import { IsoCube } from '../../components/IsoCube'
import {
  InlineLink,
  MovesBar,
  Notice,
  PadBox,
  Panel,
  ScrambleBar,
  Setting,
  SwipeHelp,
  TrainerPage,
} from '../../components/trainer/Layout'
import { ScrambleHistory } from '../../components/trainer/ScrambleHistory'
import { MovePad, type PadRow } from '../../components/trainer/parts'
import { GROUP_BY_ID, recognise, type CmllGroupId } from '../../content/cmll'
import {
  LAST_PAIRS,
  PAIR_IDS,
  RULE_GROUPS,
  lastPairScramble,
  readSeen,
  seenKey,
  seenWords,
  wayFor,
  type PairId,
  type Seen,
} from '../../content/lastPair'
import { topCorners } from '../../cube/cmll'
import type { Sticker } from '../../cube/isoView'
import { LAST_PAIR_MASKS } from '../../cube/mask'
import { parseAlg } from '../../cube/moves'
import type { Puzzle } from '../../cube/puzzle'
import { readProgress } from '../../cube/whole'
import { addAnswer, caseWeight, pickWeighted, useCaseRecords } from '../../lib/cmllProgress'
import { useScrambles, type SavedScramble } from '../../lib/scrambles'
import { useStored } from '../../lib/storage'
import { usePuzzle } from '../../lib/usePuzzle'
import { useSession } from '../../lib/useSession'
import { RecordPanel, seconds } from './Record'

export type PairChoice = PairId | 'both'

const PAD: PadRow[] = [{ label: 'Turns for the last pair', families: ['R', 'r', 'U', 'F'] }]
const isPair = (note: string | undefined): note is PairId => PAIR_IDS.some((p) => p === note)
const recordKey = (pair: PairId, seen: Seen) => `${pair}:${seenKey(seen)}`

/** Every picture of the rule, by the name of its record. */
const PICTURES = PAIR_IDS.flatMap((pair) =>
  LAST_PAIRS[pair].ways.flatMap((w) => w.seen.map((seen) => ({ pair, seen, key: recordKey(pair, seen) }))),
)
const nameOf = (key: string) => {
  const p = PICTURES.find((x) => x.key === key)
  return p && `${LAST_PAIRS[p.pair].name}: ${seenWords(p.seen)}`
}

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

interface Case {
  id: string
  /** Answered on an earlier visit, so it no longer counts. */
  repeat: boolean
  pair: PairId
  seen: Seen
  scramble: string[]
  shownAt: number
}
interface Answer {
  right: boolean
  ms: number
  /** The button that was pressed. Null when the pair was put in on the cube. */
  picked: number | null
  /** What the top corners are after it. */
  group: CmllGroupId
}

const groupAfter = (puzzle: Puzzle, scramble: readonly string[], moves: readonly string[]): CmllGroupId => {
  const corners = topCorners(puzzle.cube(scramble, moves))
  return (corners && recognise(puzzle, corners)?.group) ?? 'o'
}

/** The two-corner rule: look at two corners, and choose how the last pair goes in. */
export function PairTrainer({
  exercise,
  chosen,
  pair: choice,
  onPair,
  labelOf,
  onOther,
}: {
  /** The buttons to go to another exercise. */
  exercise: ReactNode
  chosen: string
  pair: PairChoice
  onPair: (pair: PairChoice) => void
  /** The name of an exercise, for the list of earlier scrambles. */
  labelOf: (kind: string) => string
  /** Somebody opened an earlier scramble of another exercise. */
  onOther: (kind: string) => void
}) {
  const puzzle = usePuzzle()
  const [records, setRecords] = useCaseRecords()
  const [ruleOpen, setRuleOpen] = useStored('two-corner-rule', true)
  const [current, setCurrent] = useState<Case | null>(null)
  const [answer, setAnswer] = useState<Answer | null>(null)
  const scrambles = useScrambles('cmll')
  const { add, last, select, change } = scrambles

  const opened = useRef<string | null>(null)
  const show = useCallback(
    (entry: SavedScramble) => {
      if (!puzzle || !isPair(entry.note)) return
      const scramble = parseAlg(entry.scramble)
      opened.current = entry.id
      setAnswer(null)
      setCurrent({
        id: entry.id,
        repeat: entry.result !== undefined,
        pair: entry.note,
        seen: readSeen(puzzle.cube(scramble), entry.note),
        scramble,
        shownAt: performance.now(),
      })
    },
    [puzzle],
  )
  const next = useCallback(() => {
    if (!puzzle) return
    const was = last()
    const old = was && isPair(was.note) ? recordKey(was.note, readSeen(puzzle.cube(was.scramble), was.note)) : null
    const list = PICTURES.filter((p) => (choice === 'both' || p.pair === choice) && p.key !== old)
    const { pair, key } = pickWeighted(list, (p) => caseWeight(records[`pair:${p.key}`]))
    // One of nine cubes fits, so this is quick.
    let scramble = lastPairScramble(pair)
    while (recordKey(pair, readSeen(puzzle.cube(scramble), pair)) !== key) scramble = lastPairScramble(pair)
    show(add(scramble, 'pair', pair))
    // Records change after every answer; the next pick reads them when asked.
  }, [puzzle, choice, last, add, show]) // oxlint-disable-line react-hooks/exhaustive-deps

  const session = useSession({ locked: answer !== null || !current, onNew: next })
  const { moves, restart, playing } = session
  const advance = useCallback(() => {
    restart()
    next()
  }, [restart, next])
  useEffect(() => {
    if (!puzzle) return
    // Come back to the cube this page was left with, or to one picked from the list.
    const entry = last()
    if (entry?.kind === 'pair' && isPair(entry.note)) {
      if (opened.current !== entry.id) {
        restart()
        show(entry)
        if (choice !== 'both') onPair(entry.note)
        return
      }
      if (choice === 'both' || choice === entry.note) return
    }
    restart()
    next()
  }, [puzzle, choice, last, show, next, restart]) // oxlint-disable-line react-hooks/exhaustive-deps
  const openSaved = (entry: SavedScramble) => {
    select(entry.id)
    if (entry.kind !== 'pair') {
      onOther(entry.kind)
      return
    }
    restart()
    show(entry)
    if (choice !== 'both' && isPair(entry.note)) onPair(entry.note)
  }

  const finish = useCallback(
    (picked: number | null, group: CmllGroupId) => {
      if (!current || answer) return
      const right = RULE_GROUPS.includes(group)
      const ms = performance.now() - current.shownAt
      setAnswer({ right, ms, picked, group })
      if (current.repeat) return
      change(current.id, { result: `${right ? 'right' : 'missed'}, ${seconds(ms)} s` })
      const id = `pair:${recordKey(current.pair, current.seen)}`
      setRecords((prev) => ({ ...prev, [id]: addAnswer(prev[id], right, ms) }))
    },
    [current, answer, change, setRecords],
  )
  const choose = (way: number) => {
    if (!puzzle || !current) return
    const alg = parseAlg(LAST_PAIRS[current.pair].ways[way].alg)
    // After the answer, the buttons only show the turns.
    if (!answer) finish(way, groupAfter(puzzle, current.scramble, alg))
    session.play(alg, 'start')
  }

  /* Putting the pair in on the cube is also an answer. */
  const done = useMemo(() => {
    if (!puzzle || !current || moves.length === 0) return null
    const p = readProgress(puzzle.cube(current.scramble, moves), puzzle.frames)
    return p.fb && p.sb ? groupAfter(puzzle, current.scramble, moves) : null
  }, [puzzle, current, moves])
  useEffect(() => {
    if (done && !answer && !playing) finish(null, done)
  }, [done, answer, playing, finish])

  const pair = current?.pair ?? (choice === 'both' ? 'front' : choice)
  const rule = LAST_PAIRS[pair]
  const rightWay = current ? wayFor(current.pair, current.seen) : -1

  return (
    <TrainerPage
      color="var(--color-st-yellow)"
      kicker="Step 3: CMLL"
      title="Corner trainer"
      intro={
        <>
          Only the last pair of the Second Block is missing. Put it in the right way, and the top corners are always an O, L or Pi
          case. So you need 14 corner algorithms, not 42. Do you know only nine? Then first learn L and Pi in{' '}
          <InlineLink to="/cmll/cases">All 42 cases</InlineLink>.
        </>
      }
      chosen={chosen}
      settings={
        <div className="flex flex-col gap-4">
          <Setting label="Exercise">{exercise}</Setting>
          <Setting label="Which pair">
            <Segmented
              label="Which pair"
              value={choice}
              onChange={onPair}
              options={[
                { value: 'front', label: 'Front pair' },
                { value: 'back', label: 'Back pair' },
                { value: 'both', label: 'Both' },
              ]}
            />
          </Setting>
        </div>
      }
      left={
        <>
          <ScrambleBar scramble={current?.scramble ?? null} waiting="Loading the cube...">
            <ScrambleHistory scrambles={scrambles} label={(e) => labelOf(e.kind)} onOpen={openSaved} />
          </ScrambleBar>
          <CubeStage
            scramble={current?.scramble.join(' ') ?? ''}
            moves={moves}
            mask={LAST_PAIR_MASKS[pair]}
            home="right"
            speed={3.2}
            pace={session.pace}
            onTurn={session.turn}
            wide
            label="The last pair and the top corners"
            className="dock wide:h-[28rem]"
          />
          <Panel title="How do you put the pair in?">
            <p className="text-[0.9rem] text-ink-2">
              {answer && current ? (
                <>
                  Yellow: <strong className="text-ink">{seenWords(current.seen)}</strong>. Press any way to see it on the cube.
                </>
              ) : (
                <>Look at {rule.lookAt}. Where is yellow?</>
              )}
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {rule.ways.map((way, k) => (
                <button
                  key={way.alg}
                  type="button"
                  disabled={!current}
                  onClick={(e) => {
                    // After a click, the space bar must ask for the next case and not press this button again.
                    if (e.detail > 0) e.currentTarget.blur()
                    choose(k)
                  }}
                  className={`min-h-11 rounded-lg border-[1.5px] px-3 py-2 font-mono font-semibold hover:border-ink ${
                    answer && k === rightWay
                      ? 'border-st-green bg-st-green/15'
                      : answer?.picked === k
                        ? 'border-st-orange bg-st-orange/15'
                        : 'border-line'
                  }`}
                >
                  <Moves moves={parseAlg(way.alg)} />
                </button>
              ))}
            </div>
            {answer && current && (
              <Notice tone={answer.right ? 'good' : 'more'}>
                {answer.right ? 'Correct' : 'Not correct'}. Your time: {seconds(answer.ms)} seconds. The corners are now{' '}
                {GROUP_BY_ID[answer.group].name}.
                {current.repeat && ' You answered this one before, so it does not change your record.'}
              </Notice>
            )}
          </Panel>
          <MovesBar session={session} onNew={advance} ready={puzzle !== null} newLabel="Next case">
            <SwipeHelp wide />
          </MovesBar>
          <PadBox>
            <MovePad rows={PAD} onMove={session.turn} disabled={answer !== null || playing || !current} />
          </PadBox>
        </>
      }
      right={
        <>
          <Panel
            title={`The rule: ${rule.name.toLowerCase()}`}
            aside={
              <button
                type="button"
                aria-expanded={ruleOpen}
                className="tap text-[0.86rem] text-ink-2 underline underline-offset-2"
                onClick={() => setRuleOpen(!ruleOpen)}
              >
                {ruleOpen ? 'Hide' : 'Show'}
              </button>
            }
          >
            {ruleOpen ? (
              <>
                <p className="text-[0.9rem] text-ink-2">
                  The two corners are light in the pictures. Find your picture. {rule.hidden}
                </p>
                <ul className="mt-3 flex flex-col gap-4">
                  {rule.ways.map((way) => (
                    <li key={way.alg} className="border-t border-line pt-3">
                      <Alg>{way.alg}</Alg>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        {way.seen.map((seen) => {
                          const here = answer && current && seenKey(seen) === seenKey(current.seen)
                          return (
                            <figure
                              key={seenKey(seen)}
                              className={`rounded-lg border-[1.5px] py-1.5 text-center ${here ? 'border-st-green bg-st-green/15' : 'border-transparent'}`}
                            >
                              <SeenPicture pair={pair} seen={seen} />
                              <figcaption className="mt-1 text-[0.8rem] text-ink-2">{seenWords(seen)}</figcaption>
                            </figure>
                          )
                        })}
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-line pt-3 text-[0.86rem] text-ink-2">
                  {rule.other} First do <Alg>{rule.over}</Alg>. Now it is joined like here, and you can use the rule.
                </p>
                <p className="mt-2 text-[0.86rem] text-ink-3">
                  The idea comes from James Straughan's{' '}
                  <a
                    href="https://sites.google.com/site/athefre/roux/cmll-prediction"
                    target="_blank"
                    rel="noreferrer"
                    className="text-st-blue underline underline-offset-2"
                  >
                    CMLL prediction
                  </a>
                  .
                </p>
              </>
            ) : (
              <p className="text-[0.88rem] text-ink-3">Try it from memory. Open the rule when you are not sure.</p>
            )}
          </Panel>

          <RecordPanel drill="pair" nameOf={nameOf} />
        </>
      }
    />
  )
}
