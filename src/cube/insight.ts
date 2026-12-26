/**
 * Reads the idea back out of a solution: which parts meet, which one travels,
 * which one waits, and what every turn is for.
 *
 * It all rests on one fact. A turn moves its whole layer as one solid piece,
 * so two pieces that ride together keep their distance. Two parts can
 * therefore only join on a turn that carries one of them and leaves the
 * other. Seeing a solution is seeing that turn.
 */

import {
  BLOCKS,
  FACING,
  PIECE,
  applyCodeMove,
  locatePiece,
  positionWords,
  type BlockId,
  type BlockState,
  type PieceId,
} from './block'
import { BLOCK_FAMILIES } from './blockSolver'
import { BLOCK_CHUNKS, readFeatures } from './features'
import { moveFamily, type MoveStr } from './moves'
import type { Puzzle } from './puzzle'

export interface Travel {
  /** Where the piece starts, e.g. "UF". */
  from: string
  move: MoveStr
}

export interface GuideTurn {
  move: MoveStr
  /** What this turn is for, in one or two sentences. */
  why: string
  /** Pieces to light up while it is explained. */
  pieces: PieceId[]
  /** True when it parts two pieces that sat joined; they have to meet again later. */
  splits: boolean
  /** One arrow per part that rides along. */
  arrows: Travel[]
}

export interface GuidePart {
  pieces: PieceId[]
  name: string
  where: string
}

export interface GuideStep {
  /** Index of the first turn of this step in the solution. */
  at: number
  /** What stands when the step is over. */
  goal: string
  pieces: PieceId[]
  parts: GuidePart[]
  /** Finished earlier and not part of this step; it has to stay in one piece. */
  built: GuidePart[]
  /** First clue: what to look at. */
  look: string
  /** Second clue: who travels, where to, and which layer does it. */
  idea: string[]
  /** How many joins happen on its last turn. */
  joins: number
  /** Turns that would move one part and not the other, right now. */
  splits: { name: string; families: string[] }[]
  turns: GuideTurn[]
}

const LAYER: Record<string, string> = {
  U: 'the top layer',
  D: 'the bottom layer',
  F: 'the front layer',
  B: 'the back layer',
  L: 'the left layer',
  R: 'the right layer',
  M: 'the middle slice',
  r: 'the right layer and the middle slice together',
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const list = (items: string[], word = 'and') =>
  items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} ${word} ${items[items.length - 1]}`
const same = (a: readonly PieceId[], b: readonly PieceId[]) => a.length === b.length && a.every((x) => b.includes(x))

/** "white-red edge", "front pair", "block without the green-red edge". */
export function partName(block: BlockId, pieces: readonly PieceId[]): string {
  if (pieces.length === 1) return PIECE[pieces[0]].name
  const known = BLOCK_CHUNKS[block].find((c) => same(c.pieces, pieces))
  if (known) return known.name
  const missing = BLOCKS[block].pieces.filter((p) => !pieces.includes(p.id))
  return `block without the ${list(missing.map((p) => p.name))}`
}

/** Explain a solution step by step. Each step ends when parts join, or go home, for good. */
export function explain(
  puzzle: Puzzle,
  start: BlockState,
  moves: readonly MoveStr[],
  block: BlockId = 'fb',
): GuideStep[] {
  const def = BLOCKS[block]
  const states = [start]
  for (const m of moves) states.push(applyCodeMove(states[states.length - 1], puzzle.codeMove(m)))
  const features = states.map((s) => readFeatures(s, puzzle.rotations, def))
  const n = moves.length

  const codeOf = (s: BlockState, id: PieceId) => (PIECE[id].kind === 'edge' ? s.edges : s.corners)[PIECE[id].slot]
  const carries = (s: BlockState, move: string, id: PieceId) => {
    const table = puzzle.codeMove(move)[PIECE[id].kind]
    return table[codeOf(s, id)] !== codeOf(s, id)
  }
  /** From which moment on a fact stays true until the end. */
  const settled = (fact: (i: number) => boolean) => {
    let t = n
    while (t > 0 && fact(t - 1)) t--
    return t
  }

  const [bottom, front, back, frontCorner, backCorner] = def.pieces.map((p) => p.id)
  const links = (
    [
      [front, frontCorner],
      [frontCorner, bottom],
      [bottom, backCorner],
      [backCorner, back],
    ] as [PieceId, PieceId][]
  ).map((pair) => ({ pair, time: settled((i) => features[i].frames[pair[0]] === features[i].frames[pair[1]]) }))
  const homeTime = Object.fromEntries(def.pieces.map((p) => [p.id, settled((i) => features[i].solved[p.id])])) as Record<
    PieceId,
    number
  >
  /** The pieces in the order they sit in the block, cut wherever two are not joined yet. */
  const chain = [front, frontCorner, bottom, backCorner, back]
  const partsAt = (t: number) => {
    const parts: PieceId[][] = [[chain[0]]]
    links.forEach((l, i) => {
      if (l.time <= t) parts[parts.length - 1].push(chain[i + 1])
      else parts.push([chain[i + 1]])
    })
    return parts
  }

  const times = [...new Set([...links.map((l) => l.time), ...Object.values(homeTime), n])].filter((t) => t > 0).sort((a, b) => a - b)
  /** The step in which a piece next takes part, counted from 1. */
  const usedIn = (id: PieceId, after: number) => {
    const link = links.filter((l) => l.pair.includes(id) && l.time > after).map((l) => l.time)
    const next = Math.min(...link, homeTime[id] > after ? homeTime[id] : Infinity)
    return times.indexOf(next) + 1
  }

  const where = (s: BlockState, id: PieceId) => {
    const at = locatePiece(s, PIECE[id])
    return at.solved ? 'in place' : `at the ${positionWords(at.position)}, ${def.color} facing ${FACING[at.sideFace]}`
  }
  const spot = (s: BlockState, id: PieceId) => positionWords(locatePiece(s, PIECE[id]).position)
  const partWhere = (s: BlockState, f: (typeof features)[number], part: PieceId[]) =>
    part.every((id) => f.solved[id]) ? 'already in place' : part.map((id) => (part.length > 1 ? `${PIECE[id].name} ${where(s, id)}` : where(s, id))).join('; ')
  const the = (part: PieceId[]) => `the ${partName(block, part)}`
  /** The piece that stands for a part: its edge if it has one. */
  const lead = (part: PieceId[]) => part.find((id) => PIECE[id].kind === 'edge') ?? part[0]
  const names = (parts: PieceId[][]) => list(parts.map(the))
  const arrowsFor = (s: BlockState, move: MoveStr, parts: PieceId[][]): Travel[] =>
    parts.map((part) => {
      return { from: locatePiece(s, PIECE[lead(part)]).position, move }
    })

  return times.map((end, index) => {
    const at = index === 0 ? 0 : times[index - 1]
    const s0 = states[at]
    const before = partsAt(at)
    const built = partsAt(end)
      .map((whole) => ({ whole, parts: before.filter((p) => p.every((id) => whole.includes(id))) }))
      .filter((b) => b.parts.length > 1)
    const goingHome = partsAt(end).filter((p) => p.some((id) => homeTime[id] === end))
    const joining = built.length > 0
    const wholes = joining ? built.map((b) => b.whole) : goingHome
    const parts = joining ? built.flatMap((b) => b.parts) : goingHome
    const focus = wholes.flat()
    const finished = before.filter((p) => (p.length > 1 || homeTime[p[0]] <= at) && !p.some((id) => focus.includes(id)))
    const last = moves[end - 1]
    const sEnd = states[end - 1]
    const rides = (s: BlockState, move: string, part: PieceId[]) => carries(s, move, part[0])
    const travels = parts.filter((p) => rides(sEnd, last, p))
    const waits = parts.filter((p) => !rides(sEnd, last, p))
    const endsHome = wholes.every((w) => w.every((id) => homeTime[id] <= end))
    const layer = LAYER[moveFamily(last)]
    const setups = end - at - 1

    /* ---- clue 1 ---- */
    const goal = joining
      ? built[0].whole.length === def.pieces.length
        ? 'Finish the block'
        : `Make ${names(built.map((b) => b.whole))}`
      : `Put ${names(goingHome)} in place`
    const look = !joining
      ? `${cap(names(goingHome))} ${goingHome.length > 1 ? 'only need' : 'only needs'} to go to ${goingHome.length > 1 ? 'their places' : 'its place'} next to the ${def.color} centre.`
      : built.length > 1
        ? `Here, one turn makes two things: ${names(built.map((b) => b.whole))}. First, find all of these pieces.`
        : built[0].whole.length === def.pieces.length
          ? 'These are the last parts. Join them and the block is complete.'
          : `Find these pieces. When you join them, they make ${the(built[0].whole)}.`

    /* ---- clue 2 ---- */
    const lineUp =
      setups === 0
        ? 'You can do it now, in one turn.'
        : `But first, you need ${setups === 1 ? 'one turn' : `${setups} turns`} to get these pieces ready.`
    const idea: string[] = []
    const m = moveFamily(last)
    if (joining) {
      idea.push(
        `${cap(names(travels))} ${travels.length > 1 ? 'move' : 'moves'}. ${cap(names(waits))} ${waits.length > 1 ? 'stay' : 'stays'} still.`,
        `${setups === 0 ? 'Use' : 'For the last turn, use'} ${m} (${layer}). It moves ${names(travels)} but not ${list(waits.map(the), 'or')}.${
          m === 'M'
            ? ' M is easy to forget. Remember that it moves edges and never moves a corner.'
            : m === 'r'
              ? ' r turns two layers at the same time, so check the middle slice too.'
              : ''
        }`,
      )
      for (const b of built) {
        const goes = b.parts.filter((p) => rides(sEnd, last, p))
        const stays = b.parts.filter((p) => !rides(sEnd, last, p))
        const g = locatePiece(states[end], PIECE[lead(goes[0])])
        // Joined pieces always show the block's colour on the same face.
        idea.push(
          `${cap(the(goes[0]))} must go to the ${positionWords(g.position)}, next to ${the(stays[0])}. Then ${def.color} faces ${FACING[g.sideFace]} on both.`,
        )
      }
      idea.push(lineUp)
    } else {
      idea.push(
        `${setups === 0 ? 'Use' : 'For the last turn, use'} ${m} (${layer}). It puts ${names(goingHome)} in place.`,
        setups > 0 ? `But first, you need ${setups === 1 ? 'one turn' : `${setups} turns`} to bring it to the correct spot.` : lineUp,
      )
    }

    const splits =
      joining && built.length === 1 && parts.length === 2
        ? parts.map((p, i) => ({
            name: partName(block, p),
            families: BLOCK_FAMILIES[block].filter((f) => rides(s0, f, p) && !rides(s0, f, parts[1 - i])),
          }))
        : []

    /* ---- clue 3 ---- */
    const turns = moves.slice(at, end).map((move, k): GuideTurn => {
      const i = at + k
      const s = states[i]
      const next = states[i + 1]
      const isLast = i === end - 1
      const moved = parts.filter((p) => rides(s, move, p))
      const others = before.filter((p) => !p.some((id) => focus.includes(id)) && rides(s, move, p))
      const trip = (p: PieceId[]) => `${cap(the(p))} goes from the ${spot(s, lead(p))} to the ${spot(next, lead(p))}`
      /** What the trip of one part is good for, seen from the turn that joins or places it. */
      const purpose = (p: PieceId[]) => {
        const inBefore = rides(s, last, p)
        const inAfter = rides(next, last, p)
        if (rides(sEnd, last, p)) {
          if (!inBefore && inAfter) return `. Now ${last} can move it`
          if (i === end - 2) return joining ? `. From there, ${last} brings it to the correct spot` : `. From there, ${last} puts it in place`
        } else {
          if (inBefore && !inAfter) return `. Now ${last} will not move it`
          if (i === end - 2) return `. Next, ${last} brings the other part to it`
        }
        return '. This gets it ready for the next turns'
      }
      let why: string
      if (isLast && joining) {
        why = built
          .flatMap((b) => {
            const stays = b.parts.filter((p) => !rides(s, move, p))
            return b.parts
              .filter((p) => rides(s, move, p))
              .map((p) => `${trip(p)}. It joins ${names(stays)}, which ${stays.length > 1 ? 'stay' : 'stays'} still.`)
          })
          .join(' ')
        if (endsHome) why += ' All of these pieces are now in place.'
      } else if (isLast) {
        why = `${moved.map(trip).join('. ')}. ${moved.length > 1 ? 'They are' : 'It is'} now in place.`
      } else if (moved.length === 0) {
        why = 'This turn gets other pieces ready.'
      } else {
        why = `${moved.map((p) => trip(p) + purpose(p)).join('. ')}.`
        const together = built.some((b) => b.parts.every((p) => moved.includes(p)))
        if (together) why += ' They move together here, so they do not join yet.'
      }

      if (others.length > 0) {
        const placed = others.filter((p) => p.every((id) => features[i + 1].solved[id]))
        const taken = others.filter((p) => !placed.includes(p) && p.every((id) => features[i].solved[id]))
        const rest = others.filter((p) => !placed.includes(p) && !taken.includes(p))
        const notes = [
          placed.length > 0 && `puts ${names(placed)} in place`,
          taken.length > 0 && `moves ${names(taken)} out of its place for now`,
          rest.length > 0 &&
            `moves ${list(
              rest.map((p) => {
                const step = usedIn(p[0], end - 1)
                return `${the(p)} to the ${spot(next, lead(p))}${step > index + 1 ? ` (for step ${step})` : ''}`
              }),
            )}`,
        ].filter((x) => x !== false)
        why += notes.map((note, k) => ` ${k > 0 ? 'It also' : moved.length > 0 ? 'This turn also' : 'It'} ${note}.`).join('')
      }
      const parted = links.filter(
        ({ pair: [a, b] }) =>
          features[i].frames[a] === features[i].frames[b] && features[i + 1].frames[a] !== features[i + 1].frames[b],
      )
      for (const { pair, time } of parted) {
        why += ` It also separates ${names(pair.map((id) => [id]))}. They were already joined, and they will join again in step ${times.findIndex((t) => t >= time) + 1}.`
      }
      const shown = moved.length ? moved : others
      return { move, why, splits: parted.length > 0, pieces: [...new Set([...focus, ...(moved.length ? [] : others.flat())])], arrows: arrowsFor(s, move, shown) }
    })

    return {
      at,
      goal,
      pieces: focus,
      parts: parts.map((p) => ({ pieces: p, name: partName(block, p), where: partWhere(s0, features[at], p) })),
      built: finished.map((p) => ({ pieces: p, name: partName(block, p), where: partWhere(s0, features[at], p) })),
      look,
      idea,
      joins: built.length,
      splits,
      turns,
    }
  })
}

/**
 * The solution whose idea is easiest to see: parts that meet after few
 * lining-up turns, no turns that only pay off later. A solution one move
 * longer wins when it is clearly plainer.
 */
export function easiestToSee(
  puzzle: Puzzle,
  start: BlockState,
  solutions: readonly (readonly MoveStr[])[],
  block: BlockId = 'fb',
): readonly MoveStr[] | null {
  let best: { moves: readonly MoveStr[]; cost: number } | null = null
  const shortest = Math.min(...solutions.map((m) => m.length))
  for (const moves of solutions) {
    const steps = explain(puzzle, start, moves, block)
    const idle = steps.flatMap((s) => s.turns.filter((t) => !t.pieces.every((id) => s.pieces.includes(id)))).length
    const setups = steps.reduce((sum, s) => sum + (s.turns.length - 1) ** 2, 0)
    // Two joins on one turn are elegant, but hard to find.
    const twins = steps.filter((s) => s.joins > 1).length
    // Undoing a join that was already there is the opposite of what a person would look for.
    const undone = steps.reduce((sum, s) => sum + s.turns.filter((t) => t.splits).length, 0)
    const cost = setups + 4 * undone + 2 * idle + 2 * twins + 2.5 * (moves.length - shortest)
    if (!best || cost < best.cost) best = { moves, cost }
  }
  return best?.moves ?? null
}
