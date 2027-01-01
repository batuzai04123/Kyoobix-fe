import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BLOCKS, PIECE, applyCodeMove, blockCoord, blockStateFromCoord, type BlockId, type PieceId } from '../../cube/block'
import { BLOCK_FAMILIES, SOLVER_MOVES, type BlockSolution } from '../../cube/blockSolver'
import { readFeatures } from '../../cube/features'
import { easiestToSee, explain, type Travel } from '../../cube/insight'
import { lookAhead, preparedFirst, saving, type LookAhead } from '../../cube/lookahead'
import { MASK_LABEL, blockMask, buildMask, FB_NAMES, memoryMask, type MaskMode } from '../../cube/mask'
import { parseAlg } from '../../cube/moves'
import { tidy } from '../../cube/readAlg'
import { byEase, findStarts, type RatedStart } from '../../cube/starts'
import { fullScrambleFor, randomFullScramble } from '../../cube/scramble'
import { isTypingTarget } from '../../lib/keys'
import { EMPTY_MEMORY, MEMORY_GOAL, MEMORY_WINDOW, NEW_TRY, followTry, recordTry, type MemoryRecord } from '../../lib/memoryRecord'
import { useSimple } from '../../lib/mode'
import { useScrambles, type SavedScramble } from '../../lib/scrambles'
import { useStored } from '../../lib/storage'
import { useGuide } from '../../lib/useGuide'
import { useTouch } from '../../lib/useTouch'
import { usePuzzle } from '../../lib/usePuzzle'
import { useSession } from '../../lib/useSession'
import { useSolver } from '../../solver/client'
import type { Analysis } from '../../solver/protocol'
import { Alg, Key, Segmented } from '../Bits'
import { BlockMap, BlockMapLegend } from '../BlockMap'
import { CubeStage } from '../CubeStage'
import {
  BigNumber,
  InlineLink,
  MovesBar,
  Notice,
  PadBox,
  Panel,
  ScrambleBar,
  Setting,
  SolutionList,
  SwipeHelp,
  Toggle,
  TrainerPage,
} from './Layout'
import { GuidePanel, type GuideMode } from './GuidePanel'
import { DEFAULTS, SIMPLE_LEVELS, kindLabel, kindOf, settingsOf, simpleSettings, type Settings } from './kinds'
import { LookBack } from './LookAheadBox'
import { PlanGuide, type PlanView } from './PlanGuide'
import { ScrambleHistory } from './ScrambleHistory'
import { Solutions } from './Solutions'
import {
  EMPTY_STATS,
  FB_PAD,
  LevelPicker,
  MemoryPanel,
  MovePad,
  PieceFinder,
  StatsPanel,
  levelKey,
  recordSolve,
  type PadRow,
  type Stats,
} from './parts'

interface Case {
  /** Its entry in the saved scrambles. */
  id: string
  /** Solved on an earlier visit, so it no longer counts. */
  repeat: boolean
  scramble: string[]
  coord: number
  distance: number
}

const SB_PAD: PadRow[] = [{ label: 'The four turns that keep the First Block safe', families: ['R', 'r', 'U', 'M'] }]
const SQUARE: Record<'frontPair' | 'backPair', PieceId[]> = {
  frontPair: ['DR', 'DRB', 'BR'],
  backPair: ['DR', 'DRF', 'FR'],
}
const NO_ARROWS: Travel[] = []
const COLOR = { fb: 'var(--color-st-red)', sb: 'var(--color-st-orange)' }
const PLUS_MASK = buildMask({ bright: [...FB_NAMES, 'DR'], dim: ['U', 'D', 'F', 'B', 'R'], rest: 'ignored' })

/** The trainer for either block: same tools, different pieces and turns. */
export function BlockTrainer({ block }: { block: BlockId }) {
  const def = BLOCKS[block]
  const puzzle = usePuzzle()
  const { solver, ready, progress, info, error } = useSolver(block)
  const simple = useSimple()
  const [chosen, setSettings] = useStored<Settings>(`${block}-trainer`, DEFAULTS)
  const settings = useMemo(() => (simple ? simpleSettings(block, chosen) : chosen), [simple, block, chosen])
  const [stats, setStats] = useStored<Stats>(`${block}-stats`, {})

  const [kase, setKase] = useState<Case | null>(null)
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [plus, setPlus] = useState<BlockSolution[] | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [aided, setAided] = useState(false)
  const [hint, setHint] = useState<{ at: number; move: string } | null>(null)
  const [recorded, setRecorded] = useState(false)
  const [live, setLive] = useState<{ coord: number; distance: number } | null>(null)
  const [hovered, setHovered] = useState<PieceId | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  /** This try at the case: whether the pieces were in sight, whether help was used, whether it is in the record. */
  const [attempt, setAttempt] = useState(NEW_TRY)
  /** Where the reader is in the planning guide; null when the guide shows a whole solution. */
  const [plan, setPlan] = useState<PlanView | null>(null)
  /** How the first try of this case ended. Later tries do not change the record. */
  const [firstTry, setFirstTry] = useState<{ how: 'solved' | 'missed' | 'helped'; count: number } | null>(null)
  const request = useRef(0)

  const { level, scramble: scrambleStyle } = settings
  const plusGoal = block === 'fb' && settings.goal === 'plus'
  const statsKey = plusGoal ? 'plus' : levelKey(level)
  /** Plan first, then turn without seeing the pieces of the block. */
  const fromMemory = block === 'fb' && !plusGoal && settings.shown !== 'block'
  const [memory, setMemory] = useStored<MemoryRecord>(`${block}-memory`, {})

  const scrambles = useScrambles(block)
  const { add, last, select, change } = scrambles
  const kind = kindOf(settings, plusGoal, fromMemory)

  const restartRef = useRef<() => void>(() => {})
  const closeGuide = useRef<() => void>(() => {})
  /** Put a saved scramble on the cube. */
  const show = useCallback(
    async (entry: SavedScramble) => {
      if (!puzzle || !ready) return
      const id = ++request.current
      setFailed(null)
      try {
        const scramble = parseAlg(entry.scramble)
        const coord = blockCoord(puzzle.blockState(block, scramble))
        let [distance] = await solver.distances([coord])
        let together: BlockSolution[] | null = null
        if (plusGoal) {
          together = await solver.plusEdge(coord, puzzle.blockState('sb', scramble).edges[0])
          distance = together[0]?.moves.length ?? distance
        }
        if (id !== request.current) return
        restartRef.current()
        closeGuide.current()
        setKase({ id: entry.id, scramble, coord, distance, repeat: entry.result !== undefined })
        setAnalysis(null)
        setPlus(together)
        setRevealed(false)
        setAided(entry.helped ?? false)
        setHint(null)
        setRecorded(false)
        setAttempt(NEW_TRY)
        setFirstTry(null)
        setPlan(null)
        if (distance === 0) return
        const a = await solver.analyze(coord, 1, 16)
        if (id === request.current) setAnalysis(a)
      } catch (err) {
        if (id === request.current) setFailed(err instanceof Error ? err.message : String(err))
      }
    },
    [puzzle, ready, solver, block, plusGoal],
  )
  const newCase = useCallback(async () => {
    if (!puzzle || !ready) return
    const id = ++request.current
    setFailed(null)
    try {
      let scramble: string[]
      if (plusGoal || (block === 'fb' && level === 'real' && scrambleStyle === 'full')) {
        scramble = await randomFullScramble()
      } else {
        const drill = level === 'frontPair' || level === 'backPair' ? SQUARE[level] : undefined
        const picked =
          level === 'prepare' ? await solver.caseToPrepare() : await solver.randomCase(typeof level === 'number' ? level : null, drill)
        scramble =
          scrambleStyle === 'full' ? await fullScrambleFor(puzzle, blockStateFromCoord(picked.coord), block) : picked.scramble
      }
      if (id === request.current) await show(add(scramble, kind))
    } catch (err) {
      if (id === request.current) setFailed(err instanceof Error ? err.message : String(err))
    }
  }, [puzzle, ready, solver, block, level, scrambleStyle, plusGoal, kind, show, add])

  const [locked, setLocked] = useState(false)
  const session = useSession({
    families: block === 'sb' ? BLOCK_FAMILIES.sb : undefined,
    locked: locked || !kase,
    onNew: newCase,
  })
  const { moves, count, playing, restart } = session
  useEffect(() => {
    restartRef.current = restart
  }, [restart])

  useEffect(() => {
    // Come back to the scramble this page was left with; other settings start a new one.
    // Either way state changes only once the case is ready.
    const entry = last()
    void (entry?.kind === kind ? show(entry) : newCase())
  }, [newCase, show, last, kind])
  const openSaved = (entry: SavedScramble) => {
    select(entry.id)
    // With other settings the effect above opens it, once they are in place.
    if (entry.kind === kind) void show(entry)
    else {
      const saved = settingsOf(entry.kind)
      // A case from memory does not say what was shown in place of the block: keep what is chosen now.
      const shown = saved.shown === 'nothing' && settings.shown !== 'block' ? settings.shown : saved.shown
      setSettings({ ...settings, ...saved, ...(shown ? { shown } : {}) })
    }
  }

  /* ---------------- where the block is right now ---------------- */

  const state = useMemo(
    () => (puzzle && kase ? puzzle.blockState(block, kase.scramble, moves) : null),
    [puzzle, kase, moves, block],
  )
  const features = useMemo(
    () => (puzzle && state ? readFeatures(state, puzzle.rotations, def) : null),
    [puzzle, state, def],
  )
  const coordNow = state?.centerHome ? blockCoord(state) : null
  const extraEdge = useMemo(
    () => (puzzle && kase && plusGoal ? puzzle.blockState('sb', kase.scramble, moves).edges[0] : null),
    [puzzle, kase, moves, plusGoal],
  )
  const extraHome = extraEdge === null || extraEdge === PIECE.DR.homePosition * 2
  const done = (features?.done ?? false) && extraHome

  useEffect(() => {
    if (coordNow === null) return
    let alive = true
    const ask =
      extraEdge === null
        ? solver.distances([coordNow]).then(([d]) => d)
        : solver.plusEdge(coordNow, extraEdge, 1).then((s) => s[0]?.moves.length ?? 0)
    ask.then((distance) => {
      if (alive) setLive({ coord: coordNow * 24 + (extraEdge ?? 0), distance })
    })
    return () => {
      alive = false
    }
  }, [coordNow, extraEdge, solver])
  const distanceNow = live && coordNow !== null && live.coord === coordNow * 24 + (extraEdge ?? 0) ? live.distance : null

  const { guide, begin, stop } = useGuide({ puzzle, block, state, moves, finishes: solver.finishes })
  useEffect(() => {
    closeGuide.current = stop
  }, [stop])

  /* ---------------- finishing a case ---------------- */

  const finished = done && kase !== null && moves.length > 0 && !playing
  if (finished !== locked) setLocked(finished)

  /* ---------------- turning from memory ---------------- */

  const turned = moves.length > 0
  // A played sequence or an open guide shows the pieces. Back at the scramble, a new try begins.
  const tried = followTry(attempt, { turned, playing, guided: guide !== null })
  if (tried !== attempt) setAttempt(tried)
  /** The pieces are out of sight: from the first turn until the block is done, or until the reader asks for them. */
  const hiding = fromMemory && turned && !finished && !playing && guide === null && !attempt.seen
  /** The first try of this case has not ended yet, so it still goes into the record. */
  const firstOpen = kase !== null && !kase.repeat && firstTry === null
  const judge = (how: 'solved' | 'missed' | 'helped') => {
    if (!kase) return
    setFirstTry({ how, count })
    setAttempt((a) => ({ ...a, judged: true }))
    setMemory((prev) => recordTry(prev, statsKey, how === 'solved' ? { how, extra: count - kase.distance } : { how }))
  }
  const showPieces = () => {
    if (!hiding) return
    setAttempt((a) => ({ ...a, seen: true }))
    // With help before the first turn, the try was never about memory.
    if (firstOpen && !aided) judge('missed')
  }
  const showPiecesNow = useRef(showPieces)
  useEffect(() => {
    showPiecesNow.current = showPieces
  })
  useEffect(() => {
    if (!hiding) return
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || isTypingTarget(e.target) || e.key.toLowerCase() !== 'c') return
      e.preventDefault()
      showPiecesNow.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hiding])
  // A piece that was picked in the list would stay the only one in sight afterwards.
  if (hiding && hovered) setHovered(null)

  if (finished && !recorded) {
    setRecorded(true)
    if (fromMemory) {
      if (firstOpen) judge(aided ? 'helped' : attempt.seen ? 'missed' : 'solved')
    } else if (!kase.repeat) setStats((prev) => recordSolve(prev, statsKey, count - kase.distance, aided))
  }
  // The list of earlier scrambles names the kind of case first, so "from memory" is already said there.
  const firstResult =
    firstTry &&
    (firstTry.how === 'missed'
      ? 'not solved'
      : `${firstTry.how === 'helped' ? 'solved with help' : 'solved'} in ${firstTry.count}, shortest ${kase?.distance}`)
  const result =
    !kase || kase.repeat
      ? null
      : fromMemory
        ? firstResult
        : recorded
          ? `${aided ? 'solved with help' : 'solved'} in ${count}, shortest ${kase.distance}`
          : null
  const kaseId = kase?.id
  useEffect(() => {
    if (kaseId && result) change(kaseId, { result })
  }, [kaseId, result, change])
  if (!finished && recorded && moves.length === 0) setRecorded(false)

  const help = () => {
    if (recorded || !kase) return
    showPieces()
    setAided(true)
    setAttempt((a) => ({ ...a, helped: true }))
    change(kase.id, { helped: true })
  }
  const playSolution = (solution: readonly string[]) => {
    if (kase && !recorded) change(kase.id, { helped: true })
    setAided(true)
    setAttempt((a) => ({ ...a, helped: true }))
    session.play(solution, 'start')
  }
  const showHint = async () => {
    if (coordNow === null) return
    help()
    const move =
      extraEdge === null
        ? (await solver.analyze(coordNow, 0, 1)).solutions[0]?.moves[0]
        : (await solver.plusEdge(coordNow, extraEdge, 1))[0]?.moves[0]
    if (move) setHint({ at: moves.length, move })
  }

  /* ---------------- learning to see it ---------------- */

  const guided = block === 'fb' && !plusGoal
  const touch = useTouch()
  const [pairLit, setPairLit] = useState<PieceId[] | null>(null)
  // Beside the cube on wide screens, right below it on narrow ones; one of the two is always hidden.
  const guideBeside = useRef<HTMLDivElement>(null)
  const guideBelow = useRef<HTMLDivElement>(null)

  const guideFromHere = async (mode: GuideMode) => {
    if (!puzzle || !state || coordNow === null) return
    help()
    setPairLit(null)
    const id = request.current
    const after = (path: readonly string[]) =>
      blockCoord(path.reduce((s, m) => applyCodeMove(s, puzzle.codeMove(m)), state))
    // Which pair to join first: count the turns for each, and how long the block gets with it.
    const starts: RatedStart[] = []
    for (const start of findStarts(puzzle, state, block)) {
      const rest = await solver.distances(start.paths.map(after))
      const least = Math.min(...rest)
      starts.push({ ...start, total: start.turns + least, paths: start.paths.filter((_, i) => rest[i] === least) })
    }
    starts.sort(byEase)
    // Solutions that begin by joining that pair, and keep it joined to the end.
    const [first] = starts
    const routes: string[][] = []
    for (const path of first.paths.slice(0, 6)) {
      const { solutions } = await solver.analyze(after(path), 0, 40)
      for (const s of solutions) {
        const whole = [...path, ...s.moves]
        if (tidy(whole).length === whole.length) routes.push(whole)
      }
    }
    const fitting = routes.filter((r) => {
      const step = explain(puzzle, state, r, block)[0]
      const together = [...step.parts, ...step.built].some((p) => first.pieces.every((x) => p.pieces.includes(x)))
      return first.turns === 0 ? together : step.turns.length === first.turns && first.pieces.every((x) => step.pieces.includes(x))
    })
    // This level is about one thing, so its guide shows a solution that does it.
    const prepared =
      level === 'prepare'
        ? (await solver.analyze(coordNow, 0, 60)).solutions.map((s) => preparedFirst(puzzle, state, s.moves, block)).filter((m) => m !== null)
        : []
    const best = easiestToSee(puzzle, state, [prepared, fitting, routes].find((r) => r.length > 0) ?? [], block)
    const follows = fitting.some((r) => r.join() === best?.join())
    if (!best || id !== request.current) return
    setPlan(mode === 'plan' ? { stage: 'find', turns: 0, travel: 0 } : null)
    begin({ solution: best, start: state, from: moves, starts, follows, choosing: mode === 'start' })
  }
  const planFromHere = async () => {
    await guideFromHere('plan')
    for (const place of [guideBeside, guideBelow]) place.current?.scrollIntoView({ block: 'nearest' })
  }
  const explainSolution = (solution: readonly string[]) => {
    if (!puzzle || !kase) return
    help()
    restart()
    setPlan(null)
    begin({ solution, start: puzzle.blockState(block, kase.scramble), from: [] })
    for (const place of [guideBeside, guideBelow]) place.current?.scrollIntoView({ block: 'nearest' })
  }
  /* ---------------- looking back at a finished block ---------------- */

  // Where one other turn before a join would have made the end shorter.
  const [back, setBack] = useState<{ turns: string; look: LookAhead } | null>(null)
  const ownTurns = guided && finished && kase && count > kase.distance ? tidy(moves).join(' ') : ''
  const scrambleNow = kase?.scramble
  useEffect(() => {
    const turns = parseAlg(ownTurns)
    // Rotations and turns the solver does not know cannot be compared.
    if (!puzzle || !scrambleNow || turns.length === 0 || !turns.every((m) => SOLVER_MOVES.includes(m))) return
    let alive = true
    lookAhead(puzzle, solver.finishes, puzzle.blockState(block, scrambleNow), turns, block).then(
      (looks) => {
        const [best] = looks.filter((l) => saving(l) > 0).sort((a, b) => saving(b) - saving(a))
        if (alive) setBack(best ? { turns: ownTurns, look: best } : null)
      },
      () => {}, // The solve is finished either way.
    )
    return () => {
      alive = false
    }
  }, [puzzle, solver, block, scrambleNow, ownTurns])
  const lookedBack = back && back.turns === ownTurns ? back.look : null

  /** The guide is a plan that the reader makes: answers stay closed until they are asked for. */
  const planning = plan !== null && guide !== null
  // Before the first step, the reader looks at single pieces and at pairs.
  const looking = guide?.choosing || (planning && plan.stage !== 'steps' && guide.made === 0)
  /** The turns of the step at hand are not shown yet, so nothing on the cube may give them away. */
  const closed = planning && guide.step >= plan.turns
  // The parts of this step, plus everything built so far: it must stay in sight to be kept together.
  const lit =
    guide?.next && !done
      ? [
          ...(closed ? guide.steps[guide.step].parts.flatMap((p) => p.pieces) : guide.next.pieces),
          ...guide.steps[guide.step].built.flatMap((p) => p.pieces),
        ]
      : null
  const litKey = (looking ? pairLit : lit)?.join() ?? ''
  const arrows = guide?.next && !looking && !closed && !playing && !hovered ? guide.next.arrows : NO_ARROWS

  const mask = useMemo(
    () =>
      hiding
        ? memoryMask(settings.shown === 'next')
        : litKey && !hovered
          ? // The rest of the block stays in sight, darker, so that nothing seems to be missing.
            blockMask(block, 'block', [...litKey.split(','), def.side])
          : plusGoal && !hovered && settings.mask === 'block'
            ? PLUS_MASK
            : blockMask(block, settings.mask, hovered ? [hovered, def.side] : undefined),
    [hiding, settings.shown, settings.mask, hovered, block, def.side, plusGoal, litKey],
  )

  if (error) {
    return (
      <div className="prose">
        <h1 className="text-[2.2rem] font-bold">{def.name} trainer</h1>
        <p>The solver could not start: {error}. Reload the page to try again.</p>
      </div>
    )
  }

  const guidePanel = !guided ? null : plan && guide && puzzle && state ? (
    <PlanGuide
      puzzle={puzzle}
      block={block}
      state={state}
      guide={guide}
      plan={plan}
      onPlan={setPlan}
      onLight={setPairLit}
      shortest={distanceNow}
      ready={coordNow !== null && !done}
      busy={playing}
      memory={fromMemory}
      onPlay={(m) => session.play(m)}
      onBack={session.goTo}
      onAgain={() => void guideFromHere('plan')}
      onClose={() => {
        setPairLit(null)
        setPlan(null)
        stop()
      }}
    />
  ) : (
    <GuidePanel
      block={block}
      state={state}
      guide={guide}
      onLight={setPairLit}
      shortest={distanceNow}
      ready={coordNow !== null && !done}
      busy={playing}
      onBegin={(mode) => void guideFromHere(mode)}
      onPlay={(m) => session.play(m)}
      onBack={session.goTo}
      simple={simple}
    />
  )

  const target = plusGoal ? 'Block and edge' : 'Block'
  const maxDepth = info?.maxDepth ?? (block === 'fb' ? 9 : 14)
  const inMoves = `in ${count} ${count === 1 ? 'move' : 'moves'}`
  const toGo = distanceNow === null ? '' : ` It needs ${distanceNow} more ${distanceNow === 1 ? 'move' : 'moves'}.`
  // Help counts for the try it was used in. After it, the same case can be solved without help, but not for the record.
  const withHelp = attempt.helped
  const helpedBefore = ' You used help for this case before, so it does not count for your record.'
  const recordNote =
    // The simple trainer does not show a record.
    !simple &&
    (fromMemory
      ? kase?.repeat || !attempt.judged
        ? ' You tried this one before, so it does not change your record.'
        : !withHelp && firstTry?.how === 'helped' && helpedBefore
      : kase?.repeat
        ? ' You solved this one before, so it does not change your record.'
        : !withHelp && aided && helpedBefore)
  return (
    <TrainerPage
      color={COLOR[block]}
      kicker={block === 'fb' ? 'Step 1: First Block' : 'Step 2: Second Block'}
      title={`${def.name} trainer`}
      intro={
        block === 'fb' ? (
          <>
            {simple
              ? 'Build the red block on the left. Try to see how before you turn the cube. Press New case as often as you like.'
              : 'Choose how many moves the block needs. Try to find the solution before you turn the cube. Then compare it with the shortest solutions.'}{' '}
            If you are new, start with <InlineLink to="/first-block#the-block">Meet the block</InlineLink>.
          </>
        ) : (
          <>
            The First Block is already done. Only R, r, U and M turns work here, so you cannot break it. If you are new,
            start with{' '}
            <InlineLink to="/second-block#four-turns">Five pieces, four turns</InlineLink>.
          </>
        )
      }
      chosen={(simple && SIMPLE_LEVELS[block].find((l) => l.value === level)?.label) || kindLabel(kind)}
      settings={
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
          {plusGoal ? (
            <p className="max-w-[34rem] text-[0.92rem] text-ink-2">
              These are full scrambles. Solve the First Block and the white-orange edge at the bottom-right together. Many
              fast solvers plan both before they start.
            </p>
          ) : (
            <Setting label={simple ? 'How hard?' : 'Number of moves to solve'}>
              <LevelPicker
                block={block}
                level={level}
                maxDepth={maxDepth}
                histogram={info?.histogram ?? null}
                only={simple ? SIMPLE_LEVELS[block] : undefined}
                onChange={(l) => setSettings({ ...chosen, level: l })}
                // The drill explains itself; every other level gets the goal of this way of practising.
                note={
                  fromMemory && level !== 'prepare'
                    ? `Plan all the moves before you turn. Goal: solve ${MEMORY_GOAL} of your last ${MEMORY_WINDOW} cases from memory.${
                        typeof level === 'number' && level < maxDepth ? ' Then go up one level.' : ''
                      }`
                    : undefined
                }
              />
            </Setting>
          )}
          {!simple && (
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              {block === 'fb' && (
                <Setting label="Goal">
                  <Segmented
                    label="Goal"
                    value={settings.goal}
                    onChange={(v) => setSettings({ ...settings, goal: v })}
                    options={[
                      { value: 'block', label: 'The block' },
                      { value: 'plus', label: 'Block and next edge' },
                    ]}
                  />
                </Setting>
              )}
              {!plusGoal && (
                <Setting label="Scramble">
                  <Segmented
                    label="Scramble type"
                    value={settings.scramble}
                    onChange={(v) => setSettings({ ...settings, scramble: v })}
                    options={[
                      { value: 'short', label: 'Block pieces only' },
                      { value: 'full', label: 'Whole cube' },
                    ]}
                  />
                </Setting>
              )}
              <Setting label="Colours">
                <Segmented
                  label="Which stickers are coloured"
                  value={settings.mask}
                  onChange={(v) => setSettings({ ...settings, mask: v })}
                  options={(Object.keys(MASK_LABEL) as MaskMode[]).map((m) => ({ value: m, label: MASK_LABEL[m] }))}
                />
              </Setting>
              {block === 'fb' && !plusGoal && (
                <Setting label="While you turn, show">
                  <Segmented
                    label="What you see while you turn"
                    value={settings.shown}
                    onChange={(v) => setSettings({ ...settings, shown: v })}
                    options={[
                      { value: 'block', label: 'The block' },
                      { value: 'nothing', label: 'Nothing' },
                      { value: 'next', label: 'Second Block' },
                    ]}
                  />
                  <p className="mt-2 max-w-[24rem] text-[0.86rem] text-ink-2">
                    {settings.shown === 'next' ? (
                      'Plan all your moves first. With your first turn, only the Second Block pieces keep their colours. Your hands solve the First Block from memory, and your eyes look for the next pieces. This works best with Whole cube scrambles.'
                    ) : settings.shown === 'nothing' ? (
                      'Plan all your moves first. With your first turn, the pieces turn grey. Then solve the block from memory. When your hands know the First Block, your eyes are free to look for the Second Block.'
                    ) : (
                      <>
                        To practise from memory, choose <strong>Nothing</strong>. You plan all your moves first, and the pieces turn
                        grey with your first turn.
                      </>
                    )}
                  </p>
                </Setting>
              )}
            </div>
          )}
        </div>
      }
      left={
        <>
          <ScrambleBar
            scramble={kase?.scramble ?? null}
            waiting={
              failed
                ? `Could not make a case: ${failed}`
                : ready
                  ? 'Making a case...'
                  : `Getting ready: checking ${block === 'fb' ? '5,322,240' : '1,088,640'} block positions, ${Math.round(progress * 100)}%`
            }
          >
            {!simple && <ScrambleHistory scrambles={scrambles} label={(e) => kindLabel(e.kind)} onOpen={openSaved} disabled={!ready} />}
          </ScrambleBar>
          <CubeStage
            scramble={kase?.scramble.join(' ') ?? ''}
            moves={moves}
            mask={mask}
            home={block === 'fb' ? 'left' : 'right'}
            speed={3.2}
            pace={session.pace}
            arrows={arrows}
            sudden={hiding}
            onTurn={session.turn}
            wide
            label="Scrambled cube"
            className="dock wide:h-[29rem]"
          />
          <MovesBar session={session} onNew={() => void newCase()} ready={ready}>
            <SwipeHelp wide />
            {fromMemory && kase && !finished && !playing && guide === null && (
              <>
                {!turned ? (
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <p className="text-[0.9rem] text-ink-2">
                      Plan all your moves now. The First Block pieces turn grey when you make the first turn.
                    </p>
                    <button type="button" className="btn btn-quiet" disabled={coordNow === null} onClick={() => void planFromHere()}>
                      Help me plan
                    </button>
                  </div>
                ) : hiding ? (
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <p className="text-[0.9rem] text-ink-2">
                      {settings.shown === 'next'
                        ? 'Solve the First Block from memory, and look for the Second Block pieces.'
                        : 'The pieces are hidden. Solve the block from memory.'}
                    </p>
                    <button type="button" className="btn btn-quiet" onClick={showPieces}>
                      Show the pieces <Key>C</Key>
                    </button>
                  </div>
                ) : (
                  <>
                    <Notice tone="more">
                      The block is not done yet.{toGo} Press Undo to go back one turn at a time, or finish the block now that you
                      can see it.
                    </Notice>
                    <button type="button" className="btn btn-quiet mt-2" onClick={() => session.play(moves, 'start')}>
                      Watch my turns again
                    </button>
                  </>
                )}
              </>
            )}
            {finished && kase && (
              <Notice tone={withHelp ? 'plain' : (fromMemory ? !attempt.seen : count <= kase.distance) ? 'good' : 'more'}>
                {withHelp
                  ? `${target} solved with help ${inMoves}. Press Start over and ${fromMemory ? 'do it again from memory' : 'try it again without help'}.`
                  : fromMemory && attempt.seen
                    ? `Solved ${inMoves}, but you looked at the pieces. Press Start over and try it again from memory.`
                    : `${fromMemory ? 'Solved from memory' : 'Solved'} ${inMoves}. ${
                        count <= kase.distance ? 'That is the fewest possible.' : `The shortest solution has ${kase.distance}.`
                      }`}
                {recordNote}
              </Notice>
            )}
            {!simple && lookedBack && <LookBack look={lookedBack} moves={parseAlg(ownTurns)} onShow={explainSolution} />}
            {features && !features.centerHome && (
              <Notice tone="more">
                The {def.color} centre is not on the {def.side === 'L' ? 'left' : 'right'} side now, so the app cannot check
                the block. Undo the last move, or turn the cube back.
              </Notice>
            )}
          </MovesBar>
          <PadBox>
            <MovePad rows={block === 'fb' ? FB_PAD : SB_PAD} onMove={session.turn} disabled={locked || playing || !kase} />
            <p className="mt-3 text-[0.8rem] text-ink-3 touch:hidden">
              The small letter on each button is the key on your keyboard.
              {block === 'fb' && (
                <>
                  {' '}
                  Rotate the cube with <Key>T</Key> (x) and <Key>B</Key> (x').
                </>
              )}{' '}
              See all keys on the <InlineLink to="/basics#notation">notation page</InlineLink>.
            </p>
          </PadBox>
          {guidePanel && <div className="scroll-mt-[calc(var(--bar)+var(--dock)+1rem)] wide:hidden" ref={guideBelow}>{guidePanel}</div>}
        </>
      }
      right={
        <>
          {guidePanel && <div className="hidden scroll-mt-4 wide:block" ref={guideBeside}>{guidePanel}</div>}
          <Panel
            title="The block right now"
            aside={
              !simple && (
                <Toggle checked={settings.coach} onChange={(on) => setSettings({ ...settings, coach: on })}>
                  Show my progress
                </Toggle>
              )
            }
          >
            {hiding ? (
              <p className="text-[0.88rem] text-ink-3">
                Your progress is hidden while you solve from memory. You will see it again when the block is done.
              </p>
            ) : settings.coach ? (
              <>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <BlockMap block={block} features={features} highlight={hovered} onPick={setHovered} width={176} />
                  <div>
                    <BigNumber value={done ? '0' : (distanceNow ?? '–')} unit={distanceNow === 1 && !done ? 'move to go' : 'moves to go'} />
                    <p className="mt-1.5 text-[0.86rem] text-ink-2">
                      {features ? `${features.solvedCount} of 5 pieces in place` : ''}
                      {kase && `. You started with ${kase.distance} to go.`}
                    </p>
                    {plusGoal && (
                      <p className="text-[0.86rem] text-ink-2">White-orange edge: {extraHome ? 'in place' : 'not in place yet'}</p>
                    )}
                  </div>
                </div>
                <div className="mt-2">
                  <BlockMapLegend block={block} />
                </div>
                {!simple && state && features && (
                  <div className="mt-3">
                    <PieceFinder block={block} state={state} features={features} picked={hovered} onHover={setHovered} />
                    <p className="mt-1.5 text-[0.78rem] text-ink-3">
                      {touch ? 'Press a piece to see only that piece on the cube. Press it again to see all.' : 'Move your mouse over a piece to see only that piece on the cube.'}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <p className="text-[0.88rem] text-ink-3">
                Your progress is hidden, like in a real solve. You will still see a message when the block is done.
              </p>
            )}
          </Panel>

          {!(simple && guided) && (
            <Panel title={simple ? 'Need help?' : 'Stuck?'}>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className="btn btn-quiet"
                  onClick={() => void showHint()}
                  disabled={locked || playing || coordNow === null || done}
                >
                  Show the next move
                </button>
                <button
                  type="button"
                  className="btn btn-quiet"
                  disabled={!analysis}
                  aria-expanded={revealed}
                  onClick={() => {
                    setRevealed(!revealed)
                    help()
                  }}
                >
                  {simple ? (revealed ? 'Hide the solution' : 'Show me the solution') : revealed ? 'Hide solutions' : 'Show solutions'}
                </button>
              </div>
              {hint && hint.at === moves.length && !done && (
                <p className="mt-3 text-[0.92rem]">
                  From here, you can start with <Alg>{hint.move}</Alg>
                </p>
              )}
              {/* A first try from memory that ended with a look at the pieces is in the record already, as not solved. */}
              {!simple && aided && !recorded && !(fromMemory && firstTry !== null) && (
                <p className="mt-2 text-[0.8rem] text-ink-3">You used help, so this one does not count for your record.</p>
              )}
              {revealed && analysis && puzzle && kase && (
                <div className="mt-4 flex flex-col gap-5 border-t border-line pt-4">
                  {plusGoal && plus ? (
                    <SolutionList
                      title={`Block and edge together: ${kase.distance} moves`}
                      note={`The block alone needs ${analysis.distance}.`}
                      solutions={plus.map((s) => s.moves)}
                      onPlay={playSolution}
                    />
                  ) : (
                    <Solutions
                      key={kase.coord}
                      block={block}
                      analysis={analysis}
                      puzzle={puzzle}
                      scramble={kase.scramble}
                      onPlay={playSolution}
                      onExplain={guided ? explainSolution : undefined}
                    few={simple}
                    />
                  )}
                </div>
              )}
            </Panel>
          )}

          {simple ? null : fromMemory ? (
            <Panel title="Your record from memory at this level">
              <MemoryPanel
                level={statsKey}
                record={memory}
                harder={typeof level === 'number' && level < maxDepth}
                onReset={() => setMemory((prev) => ({ ...prev, [statsKey]: EMPTY_MEMORY }))}
              />
            </Panel>
          ) : (
            <Panel title="Your record at this level">
              <StatsPanel
                level={statsKey}
                stats={stats}
                onReset={() => setStats((prev) => ({ ...prev, [statsKey]: EMPTY_STATS }))}
              />
            </Panel>
          )}
        </>
      }
    />
  )
}
