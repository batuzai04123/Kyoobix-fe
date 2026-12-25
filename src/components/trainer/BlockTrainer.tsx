import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BLOCKS, PIECE, blockCoord, blockStateFromCoord, type BlockId, type PieceId } from '../../cube/block'
import { BLOCK_FAMILIES, type BlockSolution } from '../../cube/blockSolver'
import { readFeatures } from '../../cube/features'
import { MASK_LABEL, blockMask, buildMask, FB_NAMES, type MaskMode } from '../../cube/mask'
import { fullScrambleFor, randomFullScramble } from '../../cube/scramble'
import { useStored } from '../../lib/storage'
import { usePuzzle } from '../../lib/usePuzzle'
import { useSession } from '../../lib/useSession'
import { useSolver } from '../../solver/client'
import type { Analysis } from '../../solver/protocol'
import { Alg, Key, Segmented } from '../Bits'
import { BlockMap, BlockMapLegend } from '../BlockMap'
import { CubeStage } from '../CubeStage'
import { BigNumber, InlineLink, MovesBar, Notice, Panel, ScrambleBar, Setting, SolutionList, Toggle, TrainerPage } from './Layout'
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

interface Case {
  scramble: string[]
  coord: number
  distance: number
}

const SB_PAD: PadRow[] = [{ label: 'The four turns that keep the First Block safe', families: ['R', 'r', 'U', 'M'] }]
const SQUARE: Record<'frontPair' | 'backPair', PieceId[]> = {
  frontPair: ['DR', 'DRB', 'BR'],
  backPair: ['DR', 'DRF', 'FR'],
}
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

  const restartRef = useRef<() => void>(() => {})
  const newCase = useCallback(async () => {
    if (!puzzle || !ready) return
    const id = ++request.current
    setFailed(null)
    try {
      let next: Case
      let together: BlockSolution[] | null = null
      if (plusGoal || (block === 'fb' && level === 'real' && scrambleStyle === 'full')) {
        const scramble = await randomFullScramble()
        const coord = blockCoord(puzzle.fbState(scramble))
        let [distance] = await solver.distances([coord])
        if (plusGoal) {
          together = await solver.plusEdge(coord, puzzle.blockState('sb', scramble).edges[0])
          distance = together[0]?.moves.length ?? distance
        }
        next = { scramble, coord, distance }
      } else {
        const drill = level === 'frontPair' || level === 'backPair' ? SQUARE[level] : undefined
        const picked = await solver.randomCase(typeof level === 'number' ? level : null, drill)
        const scramble =
          scrambleStyle === 'full'
            ? await fullScrambleFor(puzzle, blockStateFromCoord(picked.coord), block)
            : picked.scramble
        next = { scramble, coord: picked.coord, distance: picked.distance }
      }
      if (id !== request.current) return
      restartRef.current()
      setKase(next)
      setAnalysis(null)
      setPlus(together)
      setRevealed(false)
      setAided(false)
      setHint(null)
      setRecorded(false)
      if (next.distance === 0) return
      const a = await solver.analyze(next.coord, 1, 16)
      if (id === request.current) setAnalysis(a)
    } catch (err) {
      if (id === request.current) setFailed(err instanceof Error ? err.message : String(err))
    }
  }, [puzzle, ready, solver, block, level, scrambleStyle, plusGoal])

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
    // Making a case is asynchronous; state changes only once it is ready.
    void newCase()
  }, [newCase])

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
    setStats((prev) => recordSolve(prev, statsKey, count - kase.distance, aided))
  }
  if (!finished && recorded && moves.length === 0) setRecorded(false)

  const help = () => {
    if (!recorded) setAided(true)
  }
  const playSolution = (solution: readonly string[]) => {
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

  const mask = useMemo(
    () =>
      plusGoal && !hovered && settings.mask === 'block'
        ? PLUS_MASK
        : blockMask(block, settings.mask, hovered ? [hovered, def.side] : undefined),
    [settings.mask, hovered, block, def.side, plusGoal],
  )

  if (error) {
    return (
      <div className="prose">
        <h1 className="text-[2.2rem] font-bold">{def.name} trainer</h1>
        <p>The solver could not start: {error}. Reload the page to try again.</p>
      </div>
    )
  }

  const target = plusGoal ? 'Block and edge' : 'Block'
  return (
    <TrainerPage
      color={COLOR[block]}
      kicker={block === 'fb' ? 'Step 1: First Block' : 'Step 2: Second Block'}
      title={`${def.name} trainer`}
      intro={
        block === 'fb' ? (
          <>
            Pick how many moves from solved the block should be. Find the solution in your head first, then turn it and
            compare with the shortest ones. New here? Start with <InlineLink to="/first-block/the-block">Meet the block</InlineLink>.
          </>
        ) : (
          <>
            The First Block is already done and only R, r, U and M turns work, so it stays done. New here? Start with{' '}
            <InlineLink to="/second-block/four-turns">Five pieces, four turns</InlineLink>.
          </>
        )
      }
      settings={
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
          {plusGoal ? (
            <p className="max-w-[34rem] text-[0.92rem] text-ink-2">
              Whole-cube scrambles. Solve the First Block and the white-orange edge at the bottom-right together: the
              plan experienced solvers make in inspection.
            </p>
          ) : (
            <Setting label="Moves from solved">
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
                  : `Mapping all ${block === 'fb' ? '5,322,240' : '1,088,640'} block positions, ${Math.round(progress * 100)}%`
            }
          />
          <CubeStage
            scramble={kase?.scramble.join(' ') ?? ''}
            moves={moves}
            mask={mask}
            home={block === 'fb' ? 'left' : 'right'}
            speed={3.2}
            label="Scrambled cube"
            className="h-[24rem] wide:h-[29rem]"
          />
          <MovesBar session={session} onNew={() => void newCase()} ready={ready}>
            {finished && kase && (
              <Notice tone={aided ? 'plain' : count <= kase.distance ? 'good' : 'more'}>
                {aided
                  ? `${target} solved with help in ${count} moves. Press Start over and try it from memory.`
                  : count <= kase.distance
                    ? `Solved in ${count}, the shortest possible.`
                    : `Solved in ${count}. The shortest is ${kase.distance}, so ${count - kase.distance} to shave off.`}
              </Notice>
            )}
            {features && !features.centerHome && (
              <Notice tone="more">
                The {def.color} centre has left the {def.side === 'L' ? 'left' : 'right'} side, so the block cannot be
                judged. Undo the last move, or turn the cube back.
              </Notice>
            )}
          </MovesBar>
          <div className="rounded-xl border border-line bg-white p-4">
            <MovePad rows={block === 'fb' ? FB_PAD : SB_PAD} onMove={session.turn} disabled={locked || playing || !kase} />
            <p className="mt-3 text-[0.8rem] text-ink-3">
              The small letter on each button is its keyboard key.
              {block === 'fb' && (
                <>
                  {' '}
                  Rotate the cube with <Key>T</Key> (x) and <Key>B</Key> (x').
                </>
              )}{' '}
              The full list is on the <InlineLink to="/basics/notation">notation page</InlineLink>.
            </p>
          </div>
        </>
      }
      right={
        <>
          <Panel
            title="The block right now"
            aside={
              <Toggle checked={settings.coach} onChange={(on) => setSettings({ ...settings, coach: on })}>
                Live feedback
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
                      {features ? `${features.solvedCount} of 5 pieces home` : ''}
                      {kase && `, started at ${kase.distance}`}
                    </p>
                    {plusGoal && (
                      <p className="text-[0.86rem] text-ink-2">White-orange edge: {extraHome ? 'home' : 'not home yet'}</p>
                    )}
                  </div>
                </div>
                <div className="mt-2">
                  <BlockMapLegend block={block} />
                </div>
                {state && features && (
                  <div className="mt-3">
                    <PieceFinder block={block} state={state} features={features} onHover={setHovered} />
                    <p className="mt-1.5 text-[0.78rem] text-ink-3">Point at a piece to light only that one on the cube.</p>
                  </div>
                )}
              </>
            ) : (
              <p className="text-[0.88rem] text-ink-3">
                Feedback is hidden, like a real solve. You will still be told when the block is done.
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
                From here, a shortest solution starts with <Alg>{hint.move}</Alg>
              </p>
            )}
            {aided && !recorded && (
              <p className="mt-2 text-[0.8rem] text-ink-3">This case no longer counts towards your record.</p>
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
