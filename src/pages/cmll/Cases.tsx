import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { SHEET } from '../../app/curriculum'
import { ToolPage } from '../../app/ToolPage'
import { Moves, Segmented } from '../../components/Bits'
import { CaseDiagram, CornerDiagram } from '../../components/CornerDiagram'
import { CubeStage } from '../../components/CubeStage'
import {
  CMLL_CASES,
  CMLL_GROUPS,
  GROUP_BY_ID,
  RECOGNITION,
  algLength,
  caseCorners,
  caseSetup,
  caseTitle,
  nameLinks,
  nameReason,
  readRelations,
  stickerWords,
  type CmllCase,
  type CmllGroupId,
} from '../../content/cmll'
import { STEP_MASKS } from '../../cube/mask'
import { moveFamily, parseAlg } from '../../cube/moves'
import { STATUS_LABEL, useCaseStatus, type CaseStatus } from '../../lib/cmllProgress'
import { usePuzzle } from '../../lib/usePuzzle'
import { useSession } from '../../lib/useSession'

const STATUS_COLOR: Record<CaseStatus, string> = {
  new: 'var(--color-masked)',
  learning: 'var(--color-st-orange)',
  known: 'var(--color-st-green)',
}

export function Cases() {
  const puzzle = usePuzzle()
  const [group, setGroup] = useState<CmllGroupId>('s')
  const [picked, setPicked] = useState<CmllCase>(CMLL_CASES.find((c) => c.group === 's')!)
  const [status, setStatus] = useCaseStatus()
  const info = GROUP_BY_ID[group]
  const cases = CMLL_CASES.filter((c) => c.group === group)
  const known = CMLL_CASES.filter((c) => status[c.id] === 'known').length

  return (
    <ToolPage
      path="/cmll/cases"
      lead="All 42 corner cases, with up to three algorithms for each one. Mark the cases that you are learning. Then you can practise only those in the Advanced trainer."
    >
      <div className="wide-block">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            label="Corner group"
            value={group}
            onChange={(g) => {
              setGroup(g)
              setPicked(CMLL_CASES.find((c) => c.group === g)!)
            }}
            options={CMLL_GROUPS.map((g) => ({ value: g.id, label: g.name }))}
          />
          <p className="text-[0.88rem] text-ink-2">{known} of 42 known</p>
        </div>
        <div className="mt-4 rounded-xl border border-line bg-white p-5">
          <h2 className="!mt-0 text-[1.3rem] font-semibold">
            {info.name}
            <span className="ml-3 text-[0.86rem] font-normal text-ink-3">
              {cases.length} cases, {((100 * info.outOf27) / 27).toFixed(0)}% of solves
            </span>
          </h2>
          <p className="mt-2 max-w-[66ch] text-[0.95rem]">{info.look}</p>
          <p className="mt-1.5 max-w-[66ch] text-[0.95rem] text-ink-2">{info.advice}</p>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 wide:grid-cols-6">
            {cases.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={c.id === picked.id}
                onClick={() => setPicked(c)}
                className={`flex flex-col items-center rounded-lg border-[1.5px] px-2 pt-3 pb-2 transition-colors ${
                  c.id === picked.id ? 'border-ink bg-paper' : 'border-line hover:border-ink'
                }`}
              >
                {puzzle && <CaseDiagram puzzle={puzzle} kase={c} size={88} />}
                <span className="mt-2 flex items-center gap-1.5 text-center text-[0.84rem] leading-tight font-medium">
                  <span
                    className="size-2.5 shrink-0 rounded-[2px]"
                    style={{ background: STATUS_COLOR[status[c.id] ?? 'new'] }}
                    title={STATUS_LABEL[status[c.id] ?? 'new']}
                  />
                  {c.name}
                </span>
              </button>
            ))}
          </div>
        </div>
        <CaseCard
          key={picked.id}
          kase={picked}
          status={status[picked.id] ?? 'new'}
          onStatus={(s) => setStatus((prev) => ({ ...prev, [picked.id]: s }))}
        />
      </div>

      <h2>All algorithms in one list</h2>
      <p>
        Hold the cube as in the picture: green in front and yellow on top. The lines join stickers of the same colour, and they
        show <Link to="/cmll#recognition">where the names come from</Link>. The first algorithm of each case is the most
        used one. A grey <span className="font-mono">U</span> turn at the start only brings the case to the correct side. You can also <Link to={SHEET.path}>print them or get the PDF</Link>.
      </p>
      {CMLL_GROUPS.map((g) => (
        <section key={g.id} className="wide-block">
          <h3>{g.name}</h3>
          <ul className="mt-3 grid gap-2 !list-none !pl-0 wide:grid-cols-2">
            {CMLL_CASES.filter((c) => c.group === g.id).map((c) => (
              <li
                key={c.id}
                className="!mt-0 grid grid-cols-[72px_minmax(0,1fr)] content-center items-center gap-x-4 gap-y-2 rounded-lg border border-line bg-white p-3 sm:grid-cols-[88px_minmax(0,1fr)]"
              >
                <span className="aspect-square sm:row-span-2">
                  {puzzle && <CaseDiagram puzzle={puzzle} kase={c} className="size-full" />}
                </span>
                <p className="text-[0.95rem] font-semibold">{caseTitle(c)}</p>
                {/* On a phone the algorithms get the full width, below the picture. */}
                <ol className="!m-0 flex flex-col gap-1.5 !list-none !pl-0 max-sm:col-span-2 sm:col-start-2">
                  {c.algs.map((alg, i) => (
                    <li key={alg} className="!mt-0 flex items-baseline gap-2.5 rounded-md bg-paper px-2.5 py-1.5">
                      <Rank n={i + 1} />
                      <CaseAlg alg={alg} />
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="text-[0.88rem] text-ink-3">
        The names, positions and algorithms are from{' '}
        <a href="https://speedcubedb.com/a/3x3/CMLL" target="_blank" rel="noreferrer">
          SpeedCubeDB
        </a>
        . This app has checked that every algorithm solves the corners and does not break the blocks.
      </p>
    </ToolPage>
  )
}

/** Number of an algorithm in its list. The first one is the most used. */
const Rank = ({ n }: { n: number }) => (
  <span
    className={`grid size-5 shrink-0 place-items-center rounded-[5px] text-[0.72rem] font-semibold ${n === 1 ? 'bg-st-yellow text-ink' : 'bg-white text-ink-3'}`}
  >
    {n}
  </span>
)

/** One algorithm on one line, or on two when it is long. The U turn that only lines the case up is grey. */
function CaseAlg({ alg }: { alg: string }) {
  const moves = parseAlg(alg)
  const lineUp = moveFamily(moves[0]) === 'U' ? 1 : 0
  return (
    <span className="block font-mono text-[0.98rem] leading-normal font-semibold text-balance [word-spacing:0.12em]">
      {lineUp > 0 && <span className="font-medium text-ink-3">{moves[0]} </span>}
      <Moves moves={moves.slice(lineUp)} />
    </span>
  )
}

const ANSWER = { same: 'the same colour', opposite: 'the opposite colour', neighbour: 'another colour (not the same, not opposite)' }

function CaseCard({
  kase,
  status,
  onStatus,
}: {
  kase: CmllCase
  status: CaseStatus
  onStatus: (s: CaseStatus) => void
}) {
  const puzzle = usePuzzle()
  const session = useSession({})
  const setup = useMemo(() => caseSetup(kase.algs[0]), [kase])
  const corners = puzzle ? caseCorners(puzzle, kase.algs[0]) : null
  const marks = RECOGNITION[kase.group]
  const reason = corners && nameReason(kase, nameLinks(kase.group, corners))
  const answers = corners ? readRelations(kase.group, corners) : []
  return (
    <section className="demo-grid mt-4 overflow-clip rounded-xl border border-line bg-white wide:grid wide:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="demo-cube p-3">
        <CubeStage
          scramble={setup.join(' ')}
          moves={session.moves}
          mask={STEP_MASKS.cmll}
          home="right"
          speed={2.4}
          pace={session.pace}
          onTurn={session.turn}
          wide
          label={caseTitle(kase)}
          className="wide:h-[320px]"
        />
        <div className="mt-2 flex items-center gap-3 px-1">
          <button type="button" className="btn btn-quiet" disabled={!session.moves.length} onClick={session.restart}>
            Start over
          </button>
          <span className="text-[0.82rem] text-ink-3 touch:hidden">You can also use your keyboard to turn the cube.</span>
          <span className="hidden text-[0.82rem] text-ink-3 touch:inline">Swipe a layer to turn it.</span>
        </div>
      </div>
      <div className="flex flex-col gap-4 p-5 wide:pl-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="!mt-0 text-[1.2rem] font-semibold">{caseTitle(kase)}</h3>
          <Segmented
            label="How well you know this case"
            value={status}
            onChange={onStatus}
            options={(Object.keys(STATUS_LABEL) as CaseStatus[]).map((s) => ({ value: s, label: STATUS_LABEL[s] }))}
          />
        </div>
        {puzzle && reason && (
          <div className="flex flex-wrap items-center gap-4">
            <span className="grid w-[144px] place-items-center">
              <CaseDiagram puzzle={puzzle} kase={kase} size={120} />
            </span>
            <p className="min-w-0 flex-1 basis-56 text-[0.92rem] text-ink-2">{reason}</p>
          </div>
        )}
        {corners && (
          <div className="flex flex-wrap items-center gap-4">
            <CornerDiagram corners={corners} size={144} marks={marks} label="Stickers to compare" />
            <div className="min-w-0 flex-1 basis-56 text-[0.92rem] text-ink-2">
              <p>Compare these with sticker 1, {stickerWords(marks[0])}:</p>
              <ul className="mt-1 !list-none !pl-0">
                {marks.slice(1).map((m, i) => (
                  <li key={m.join()}>
                    <strong>{i + 2}</strong>, {stickerWords(m)}: {ANSWER[answers[i]]}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
        <ul className="flex flex-col gap-1.5 !list-none !pl-0">
          {kase.algs.map((alg, i) => (
            <li key={alg} className="!mt-0 flex items-center gap-3 rounded-lg bg-paper px-3 py-2">
              <Rank n={i + 1} />
              <span className="min-w-0 flex-1">
                <CaseAlg alg={alg} />
                <span className="mt-0.5 block text-[0.78rem] text-ink-3">
                  {algLength(alg)} moves{i === 0 ? ', most used' : ''}
                </span>
              </span>
              <button
                type="button"
                className="btn btn-quiet !px-3 !py-1 text-[0.82rem]"
                disabled={!puzzle}
                onClick={() => session.play(parseAlg(alg), 'start')}
              >
                Play
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
