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
import { BLOCK_CHUNKS, readFeatures } from './features'
import type { MoveStr } from './moves'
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
  /** What it does to pieces that are not part of this step; empty when nothing. */
  also: string
  /** Pieces to light up while it is explained. */
  pieces: PieceId[]
  /** True when it parts two pieces that sat joined; they have to meet again later. */
  splits: boolean
  /** True when this step works without it: the turn is there for pieces of a later step. */
  ahead: boolean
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
  /** Pieces that are not part of this step and were not in place before it. */
  later: PieceId[]
  /** The whole step in one or two short sentences. */
  summary: string
  /** How many joins happen on its last turn. */
  joins: number
  turns: GuideTurn[]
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

  /** What each step brings together, before any words are put to it. */
  const outline = times.map((end, index) => {
    const at = index === 0 ? 0 : times[index - 1]
    const before = partsAt(at)
    const built = partsAt(end)
      .map((whole) => ({ whole, parts: before.filter((p) => p.every((id) => whole.includes(id))) }))
      .filter((b) => b.parts.length > 1)
    const goingHome = partsAt(end).filter((p) => p.some((id) => homeTime[id] === end))
    const joining = built.length > 0
    const wholes = joining ? built.map((b) => b.whole) : goingHome
    const parts = joining ? built.flatMap((b) => b.parts) : goingHome
    return { at, end, before, built, goingHome, joining, wholes, parts, focus: wholes.flat() }
  })
  const rides = (s: BlockState, move: string, part: PieceId[]) => carries(s, move, part[0])
  /** A turn that moves nothing its own step needs. It gets pieces ready for a later step. */
  const isAhead = (i: number) => {
    const o = outline.find((x) => i < x.end)
    return o !== undefined && i < o.end - 1 && !o.parts.some((p) => rides(states[i], moves[i], p))
  }
  /** What such turns are good for: the next thing that is made with the pieces they move. */
  const target = (index: number, parts: PieceId[][]) => {
    const ids = parts.flat()
    const next = outline.slice(index + 1).find((o) => o.focus.some((id) => ids.includes(id)))
    const whole = next?.joining ? next.wholes.find((w) => w.some((id) => ids.includes(id))) : undefined
    return whole && whole.length < def.pieces.length && BLOCK_CHUNKS[block].some((c) => same(c.pieces, whole)) ? the(whole) : names(parts)
  }

  return outline.map(({ at, end, before, built, goingHome, joining, wholes, parts, focus }, index) => {
    const s0 = states[at]
    const finished = before.filter((p) => (p.length > 1 || homeTime[p[0]] <= at) && !p.some((id) => focus.includes(id)))
    const last = moves[end - 1]
    const sEnd = states[end - 1]
    const endsHome = wholes.every((w) => w.every((id) => homeTime[id] <= end))
    const later = def.pieces.map((p) => p.id).filter((id) => !focus.includes(id) && homeTime[id] > at)
    const otherParts = before.filter((p) => !p.some((id) => focus.includes(id)))

    /* ---- the step in short ---- */
    const goal = joining
      ? built[0].whole.length === def.pieces.length
        ? 'Finish the block'
        : `Make ${names(built.map((b) => b.whole))}`
      : `Put ${names(goingHome)} in place`
    const early = moves.slice(at, end - 1).map((move, k) => ({ move, i: at + k, ahead: isAhead(at + k) }))
    const needed = early.filter((t) => !t.ahead).map((t) => t.move)
    const extra = early.filter((t) => t.ahead)
    const helped = otherParts.filter((p) => extra.some((t) => rides(states[t.i], t.move, p)))
    const clauses = [
      needed.length > 0 &&
        `${needed.length > 2 && extra.length === 0 ? `The first ${needed.length} turns` : list(needed)} ${needed.length === 1 ? 'gets' : 'get'} the pieces ready`,
      helped.length > 0 && `${list(extra.map((t) => t.move))} ${extra.length === 1 ? 'prepares' : 'prepare'} ${target(index, helped)}`,
    ].filter((x) => x !== false)
    const ready = clauses.length === 0 ? '' : `${clauses.join(', and ')}. Then `
    const joins = built.map((b) => {
      const goes = b.parts.filter((p) => rides(sEnd, last, p))
      const stays = b.parts.filter((p) => !rides(sEnd, last, p))
      return `joins ${names(goes)} to ${names(stays)}`
    })
    const summary = `${ready}${last} ${joining ? joins.join(' and ') : `puts ${names(goingHome)} in place`}.`

    /* ---- turn by turn ---- */
    const turns = moves.slice(at, end).map((move, k): GuideTurn => {
      const i = at + k
      const s = states[i]
      const next = states[i + 1]
      const isLast = i === end - 1
      const moved = parts.filter((p) => rides(s, move, p))
      const others = otherParts.filter((p) => rides(s, move, p))
      const ahead = isAhead(i)
      const trip = (p: PieceId[]) => `${cap(the(p))} goes from the ${spot(s, lead(p))} to the ${spot(next, lead(p))}`
      const still = (p: PieceId[], a: BlockState, b: BlockState) => p.every((id) => codeOf(a, id) === codeOf(b, id))
      /** A piece that was moved out of the way in an earlier step, and now comes back. */
      const comesBack = (p: PieceId[]) => {
        for (let j = at - 1; j >= 0; j--) {
          if (isAhead(j) && rides(states[j], moves[j], p) && still(p, states[j], next)) {
            return ` Now ${the(p)} is back where it was before ${moves[j]} in step ${outline.findIndex((o) => j < o.end) + 1}.`
          }
        }
        return ''
      }
      /** What a turn made ahead of time does for a piece, seen from the turn that ends this step. */
      const prepares = (p: PieceId[]) => {
        if (!still(p, next, sEnd)) return ''
        if (rides(next, last, p)) return ` Then ${last} brings it to the ${spot(states[end], lead(p))}.`
        return rides(s, last, p) ? ` Now ${last} will not move it.` : ''
      }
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
              .map((p) => `${trip(p)}. It joins ${names(stays)}, which ${stays.length > 1 ? 'stay' : 'stays'} still.${comesBack(p)}`)
          })
          .join(' ')
        if (endsHome) why += ' All of these pieces are now in place.'
      } else if (isLast) {
        why = `${moved.map(trip).join('. ')}. ${moved.length > 1 ? 'They are' : 'It is'} now in place.`
      } else if (ahead) {
        why =
          others.length === 0
            ? 'This turn does not move any piece of the block.'
            : `This turn is not for ${names(wholes)}. It prepares ${target(index, others)}. ${others.map((p) => `${trip(p)}.${prepares(p)}`).join(' ')}`
      } else {
        why = `${moved.map((p) => trip(p) + purpose(p)).join('. ')}.`
        const together = built.some((b) => b.parts.every((p) => moved.includes(p)))
        if (together) why += ' They move together here, so they do not join yet.'
      }

      let also = ''
      if (others.length > 0 && !ahead) {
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
        also = notes.map((note, k) => `${k > 0 ? 'It also' : 'This turn also'} ${note}.`).join(' ')
      }
      const parted = links.filter(
        ({ pair: [a, b] }) =>
          features[i].frames[a] === features[i].frames[b] && features[i + 1].frames[a] !== features[i + 1].frames[b],
      )
      for (const { pair, time } of parted) {
        why += ` It also separates ${names(pair.map((id) => [id]))}. They were already joined, and they will join again in step ${times.findIndex((t) => t >= time) + 1}.`
      }
      const shown = moved.length ? moved : others
      return { move, why, also, splits: parted.length > 0, ahead, pieces: [...new Set([...focus, ...(moved.length ? [] : others.flat())])], arrows: arrowsFor(s, move, shown) }
    })

    return {
      at,
      goal,
      pieces: focus,
      parts: parts.map((p) => ({ pieces: p, name: partName(block, p), where: partWhere(s0, features[at], p) })),
      built: finished.map((p) => ({ pieces: p, name: partName(block, p), where: partWhere(s0, features[at], p) })),
      later,
      summary,
      joins: built.length,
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
    const idle = steps.flatMap((s) => s.turns.filter((t) => t.ahead)).length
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
