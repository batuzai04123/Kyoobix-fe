import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BLOCKS, PIECE, applyCodeMove, blockCoord, blockStateFromCoord, type BlockId, type PieceId } from '../../cube/block'
import { BLOCK_FAMILIES, SOLVER_MOVES, type BlockSolution } from '../../cube/blockSolver'
import { readFeatures } from '../../cube/features'
import { easiestToSee, explain, type Travel } from '../../cube/insight'
import { lookAhead, preparedFirst, saving, type LookAhead } from '../../cube/lookahead'
import { MASK_LABEL, blockMask, buildMask, FB_NAMES, type MaskMode } from '../../cube/mask'
import { parseAlg } from '../../cube/moves'
import { tidy } from '../../cube/readAlg'
import { byEase, findStarts, type RatedStart } from '../../cube/starts'
import { fullScrambleFor, randomFullScramble } from '../../cube/scramble'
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
import { GuidePanel } from './GuidePanel'
import { LookBack } from './LookAheadBox'
import { ScrambleHistory } from './ScrambleHistory'
import { Solutions } from './Solutions'
import {
  EMPTY_STATS,
  FB_PAD,
  LevelPicker,
  MovePad,
  PieceFinder,
  StatsPanel,
  levelKey,
  recordSolve,
  type Level,
  type PadRow,
  type Stats,
} from './parts'

interface Settings {
  level: Level
  scramble: 'short' | 'full'
  mask: MaskMode
  /** Show how many moves remain after every turn. */
  coach: boolean
  /** First Block only: stop at the block, or solve the bottom-right edge with it. */
  goal: 'block' | 'plus'
}

const DEFAULTS: Settings = { level: 3, scramble: 'short', mask: 'block', coach: true, goal: 'block' }

/** The settings that decide what a scramble is like, as saved with it. */
const kindOf = (s: Settings, plus: boolean) => (plus ? 'plus' : `${s.level}/${s.scramble}`)

function settingsOf(kind: string): Partial<Settings> {
  if (kind === 'plus') return { goal: 'plus' }
  const [level, scramble] = kind.split('/')
  return {
    goal: 'block',
    level: Number(level) || (level as Level),
    scramble: scramble === 'full' ? 'full' : 'short',
  }
}

function kindLabel(kind: string): string {
  const { goal, level, scramble } = settingsOf(kind)
  if (goal === 'plus') return 'block and next edge'
  const what =
    typeof level === 'number'
      ? `${level} ${level === 1 ? 'move' : 'moves'}`
      : level === 'frontPair'
        ? 'last pair, front'
        : level === 'backPair'
          ? 'last pair, back'
          : level === 'prepare'
            ? 'prepare the last pair'
            : 'like a real scramble'
  return scramble === 'full' ? `${what}, whole cube` : what
}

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
  const [settings, setSettings] = useStored<Settings>(`${block}-trainer`, DEFAULTS)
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
  const request = useRef(0)

  const { level, scramble: scrambleStyle } = settings
  const plusGoal = block === 'fb' && settings.goal === 'plus'
  const statsKey = plusGoal ? 'plus' : levelKey(level)

  const scrambles = useScrambles(block)
  const { add, last, select, change } = scrambles
  const kind = kindOf(settings, plusGoal)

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
    else setSettings({ ...settings, ...settingsOf(entry.kind) })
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

  /* ---------------- finishing a case ---------------- */

  const finished = done && kase !== null && moves.length > 0 && !playing
  if (finished !== locked) setLocked(finished)
  if (finished && !recorded) {
    setRecorded(true)
    if (!kase.repeat) setStats((prev) => recordSolve(prev, statsKey, count - kase.distance, aided))
  }
  const result =
    recorded && kase && !kase.repeat ? `${aided ? 'solved with help' : 'solved'} in ${count}, shortest ${kase.distance}` : null
  const kaseId = kase?.id
  useEffect(() => {
    if (kaseId && result) change(kaseId, { result })
  }, [kaseId, result, change])
  if (!finished && recorded && moves.length === 0) setRecorded(false)

  const help = () => {
    if (recorded || !kase) return
    setAided(true)
    change(kase.id, { helped: true })
  }
  const playSolution = (solution: readonly string[]) => {
    if (kase && !recorded) change(kase.id, { helped: true })
    setAided(true)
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
  const { guide, begin, stop } = useGuide({ puzzle, block, state, moves, finishes: solver.finishes })
  useEffect(() => {
    closeGuide.current = stop
  }, [stop])
  // Beside the cube on wide screens, right below it on narrow ones; one of the two is always hidden.
  const guideBeside = useRef<HTMLDivElement>(null)
  const guideBelow = useRef<HTMLDivElement>(null)

  const guideFromHere = async (choosing: boolean) => {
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
    if (best && id === request.current) begin({ solution: best, start: state, from: moves, starts, follows, choosing })
  }
  const explainSolution = (solution: readonly string[]) => {
    if (!puzzle || !kase) return
    help()
    restart()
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

  // The parts of this step, plus everything built so far: it must stay in sight to be kept together.
  const lit =
    guide?.next && !done
      ? [
          ...guide.next.pieces,
          ...guide.steps[guide.step].built.flatMap((p) => p.pieces),
        ]
      : null
  const litKey = (guide?.choosing ? pairLit : lit)?.join() ?? ''
  const arrows = guide?.next && !guide.choosing && !playing && !hovered ? guide.next.arrows : NO_ARROWS

  const mask = useMemo(
    () =>
      litKey && !hovered
        ? // The rest of the block stays in sight, darker, so that nothing seems to be missing.
          blockMask(block, 'block', [...litKey.split(','), def.side])
        : plusGoal && !hovered && settings.mask === 'block'
        ? PLUS_MASK
        : blockMask(block, settings.mask, hovered ? [hovered, def.side] : undefined),
    [settings.mask, hovered, block, def.side, plusGoal, litKey],
  )

  if (error) {
    return (
      <div className="prose">
        <h1 className="text-[2.2rem] font-bold">{def.name} trainer</h1>
        <p>The solver could not start: {error}. Reload the page to try again.</p>
      </div>
    )
  }

  const guidePanel = guided ? (
    <GuidePanel
      block={block}
      state={state}
      guide={guide}
      onLight={setPairLit}
      shortest={distanceNow}
      ready={coordNow !== null && !done}
      busy={playing}
      onBegin={(choosing) => void guideFromHere(choosing)}
      onPlay={(m) => session.play(m)}
      onBack={session.goTo}
    />
  ) : null

  const target = plusGoal ? 'Block and edge' : 'Block'
  return (
    <TrainerPage
      color={COLOR[block]}
      kicker={block === 'fb' ? 'Step 1: First Block' : 'Step 2: Second Block'}
      title={`${def.name} trainer`}
      intro={
        block === 'fb' ? (
          <>
            Choose how many moves the block needs. Try to find the solution before you turn the cube. Then compare it with
            the shortest solutions. If you are new, start with <InlineLink to="/first-block/the-block">Meet the block</InlineLink>.
          </>
        ) : (
          <>
            The First Block is already done. Only R, r, U and M turns work here, so you cannot break it. If you are new,
            start with{' '}
            <InlineLink to="/second-block/four-turns">Five pieces, four turns</InlineLink>.
          </>
        )
      }
      chosen={kindLabel(kind)}
      settings={
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
          {plusGoal ? (
            <p className="max-w-[34rem] text-[0.92rem] text-ink-2">
              These are full scrambles. Solve the First Block and the white-orange edge at the bottom-right together. Many
              fast solvers plan both before they start.
            </p>
          ) : (
            <Setting label="Number of moves to solve">
              <LevelPicker
                block={block}
                level={level}
                maxDepth={info?.maxDepth ?? (block === 'fb' ? 9 : 14)}
                histogram={info?.histogram ?? null}
                onChange={(l) => setSettings({ ...settings, level: l })}
              />
            </Setting>
          )}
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
          </div>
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
            <ScrambleHistory scrambles={scrambles} label={(e) => kindLabel(e.kind)} onOpen={openSaved} disabled={!ready} />
          </ScrambleBar>
          <CubeStage
            scramble={kase?.scramble.join(' ') ?? ''}
            moves={moves}
            mask={mask}
            home={block === 'fb' ? 'left' : 'right'}
            speed={3.2}
            pace={session.pace}
            arrows={arrows}
            onTurn={session.turn}
            wide
            label="Scrambled cube"
            className="dock wide:h-[29rem]"
          />
          <MovesBar session={session} onNew={() => void newCase()} ready={ready}>
            <SwipeHelp wide />
            {finished && kase && (
              <Notice tone={aided ? 'plain' : count <= kase.distance ? 'good' : 'more'}>
                {aided
                  ? `${target} solved with help in ${count} moves. Press Start over and try it again without help.`
                  : count <= kase.distance
                    ? `Solved in ${count} moves. That is the fewest possible.`
                    : `Solved in ${count} moves. The shortest solution has ${kase.distance}.`}
                {kase.repeat && ' You solved this one before, so it does not change your record.'}
              </Notice>
            )}
            {lookedBack && <LookBack look={lookedBack} moves={parseAlg(ownTurns)} onShow={explainSolution} />}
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
              See all keys on the <InlineLink to="/basics/notation">notation page</InlineLink>.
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
              <Toggle checked={settings.coach} onChange={(on) => setSettings({ ...settings, coach: on })}>
                Show my progress
              </Toggle>
            }
          >
            {settings.coach ? (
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
                {state && features && (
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

          <Panel title="Stuck?">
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
                {revealed ? 'Hide solutions' : 'Show solutions'}
              </button>
            </div>
            {hint && hint.at === moves.length && !done && (
              <p className="mt-3 text-[0.92rem]">
                From here, you can start with <Alg>{hint.move}</Alg>
              </p>
            )}
            {aided && !recorded && (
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
                  />
                )}
              </div>
            )}
          </Panel>

          <Panel title="Your record at this level">
            <StatsPanel
              level={statsKey}
              stats={stats}
              onReset={() => setStats((prev) => ({ ...prev, [statsKey]: EMPTY_STATS }))}
            />
          </Panel>
        </>
      }
    />
  )
}
