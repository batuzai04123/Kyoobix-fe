import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { SHEET, TUTORIAL } from '../app/curriculum'
import { BadEdgesMap } from '../components/BadEdgesMap'
import { CaseDiagram, CornerDiagram } from '../components/CornerDiagram'
import { EdgeCube } from '../components/EdgeCube'
import { EdgeDiagram, SliceDiagram } from '../components/EdgeDiagram'
import { ARROWS } from '../content/badEdges'
import { CASE_BY_ID, CMLL_CASES, GROUP_BY_ID, PLACE_ALGS, TWIST_ALGS, caseCorners, type CmllGroupId } from '../content/cmll'
import { SHEET_SIDES, SHEET_SLICE, sheetState } from '../content/sheetLse'
import PICTURES from '../content/sheetPictures.json'
import type { LseState } from '../cube/lse'
import type { Puzzle } from '../cube/puzzle'
import { usePuzzle } from '../lib/usePuzzle'
import './sheet.css'

const PAGES = 5

/** One sheet of paper. On the screen it is a white card; "npm run pdf" and the print button make a page of it. */
function Paper({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="sheet mt-6 flex flex-col rounded-xl border border-line bg-white p-4 sm:p-6">
      <h2 className="border-b-2 border-ink pb-1.5 text-[1.3rem] font-bold print:text-[15pt]">{title}</h2>
      {children}
      <p className="mt-auto flex flex-wrap justify-between gap-x-4 pt-4 text-[0.76rem] text-ink-3 print:pt-2 print:text-[7.5pt]">
        <span>
          Free Roux lessons and trainers: <a href="https://kyoobix.app/">kyoobix.app</a>. You can print and share this sheet.
        </span>
        <span>
          Page {n} of {PAGES}
        </span>
      </p>
    </section>
  )
}

const Heading = ({ children }: { children: ReactNode }) => (
  <h3 className="mt-5 mb-2 text-[1.02rem] font-semibold print:mt-3 print:mb-1.5 print:text-[11pt]">{children}</h3>
)
const Moves = ({ children }: { children: string }) => (
  <span className="block font-mono text-[0.92rem] leading-snug font-semibold text-balance print:text-[9.5pt]">{children}</span>
)
const M = ({ children }: { children: string }) => <span className="font-mono font-semibold">{children}</span>
const Small = ({ children }: { children: ReactNode }) => (
  <span className="block text-[0.84rem] leading-snug text-ink-2 print:text-[8pt]">{children}</span>
)

/** A picture, and next to it a name, some words and the moves. */
function Case({ picture, name, alg, children }: { picture?: ReactNode; name?: string; alg: string; children?: ReactNode }) {
  return (
    <li className="flex items-center gap-3 print:gap-2">
      {picture !== undefined && <span className="grid size-[76px] shrink-0 place-items-center print:size-[19.5mm]">{picture}</span>}
      <span className="min-w-0">
        {name && <span className="block text-[0.88rem] font-semibold print:text-[8.5pt]">{name}</span>}
        {children && <Small>{children}</Small>}
        <Moves>{alg}</Moves>
      </span>
    </li>
  )
}

const TURNS = [
  ['R L U D F B', 'turn the right, left, top, bottom, front or back side, in the same direction as a clock when you look at that side'],
  ['M', 'turns the middle slice, between left and right, in the same direction as L'],
  ['r', 'turns the right side and the middle slice together, in the same direction as R'],
  ["R'  R2", 'a small line means the other direction, and a 2 means a half turn'],
]

const picture = 'size-full'

function CornerCases({ puzzle, group }: { puzzle: Puzzle | null; group: CmllGroupId }) {
  return (
    <>
      <Heading>{GROUP_BY_ID[group].name}</Heading>
      <ul className="grid gap-x-4 gap-y-3 sm:grid-cols-2 wide:grid-cols-3 print:grid-cols-3 print:gap-x-3 print:gap-y-2">
        {CMLL_CASES.filter((c) => c.group === group).map((c) => (
          <Case
            key={c.id}
            name={c.name}
            alg={c.algs[0]}
            picture={puzzle && <CaseDiagram puzzle={puzzle} kase={c} className={picture} />}
          />
        ))}
      </ul>
    </>
  )
}

/** Small pictures with the moves under them. */
function Tiles({ puzzle, algs, picture }: { puzzle: Puzzle | null; algs: readonly string[]; picture: (s: LseState, alg: string) => ReactNode }) {
  return (
    <ul className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-5 wide:grid-cols-7 print:grid-cols-7 print:gap-x-2 print:gap-y-2">
      {algs.map((alg) => (
        <li key={alg} className="flex flex-col items-center gap-1.5 text-center print:gap-0.5">
          <span className="grid h-[76px] place-items-center print:h-[17mm]">{puzzle && picture(sheetState(puzzle, alg), alg)}</span>
          <span className="font-mono text-[0.84rem] leading-snug font-semibold text-balance print:text-[8pt]">{alg}</span>
        </li>
      ))}
    </ul>
  )
}
const Note = ({ children }: { children: ReactNode }) => (
  <p className="mb-3 text-[0.84rem] text-ink-2 print:mb-1.5 print:text-[8pt] print:leading-snug">{children}</p>
)

/** Files that people can keep on a phone. "npm run pdf" makes them from the pages above. */
const TO_SAVE = [
  { ...PICTURES.beginner, name: 'For beginners', alt: 'Roux method algorithms for beginners: 2-look CMLL and the arrow for the last six edges' },
  { ...PICTURES.cmll, name: 'All 42 CMLL cases', alt: 'CMLL algorithms: pictures of all 42 cases with one algorithm for each' },
  { ...PICTURES.edges, name: 'Bad edges (EO)', alt: 'Map of all patterns of bad edges in the last six edges of the Roux method, with the moves that fix them' },
]

/** All algorithms on paper. "npm run pdf" makes the files from this page. */
export default function Sheet() {
  const puzzle = usePuzzle()
  return (
    <article className="mx-auto max-w-[62rem]" data-ready={puzzle ? '' : undefined}>
      <div className="print:hidden">
        <header className="prose">
          <h1 className="text-[2rem] font-bold sm:text-[2.5rem] wide:text-[3rem]">{SHEET.title}</h1>
          <p className="text-[1.18rem] leading-[1.5] text-ink-2">
            The algorithms for the Roux method on the Rubik’s Cube, on five pages that you can print. If you are a beginner, start
            with the first page.
          </p>
        </header>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={SHEET.file} target="_blank" rel="noreferrer" className="btn btn-primary">
            Open the PDF
          </a>
          <button type="button" className="btn" disabled={!puzzle} onClick={() => window.print()}>
            Print this page
          </button>
          <a href="#pictures" className="btn">
            Save as pictures
          </a>
        </div>
        <div className="prose mt-6">
          <ul>
            <li>
              <strong>Page 1:</strong> 2-look CMLL, the nine algorithms to start with, and the arrow.
            </li>
            <li>
              <strong>Pages 2 and 3:</strong> all 42 CMLL cases, with one algorithm for each.
            </li>
            <li>
              <strong>Page 4:</strong> the last six edges (LSE), part 1. One map shows how to fix all patterns of bad edges.
            </li>
            <li>
              <strong>Page 5:</strong> parts 2 and 3 of the last six edges.
            </li>
          </ul>
          <p>
            The First Block and the Second Block are not on the sheet, because you solve them without algorithms. If you are new to
            Roux, read the <Link to={TUTORIAL.path}>Roux method tutorial</Link> first.
          </p>
        </div>
      </div>

      {/* The last sheet must be the last child here: see sheet.css. */}
      <div>
        <Paper n={1} title="Roux algorithms for beginners">
          <p className="mt-3 text-[0.92rem] print:mt-2 print:text-[9pt]">
            <strong>Hold the cube with yellow on top, green in front and red on the left.</strong> The pictures show the top of the
            cube from above, with the front at the bottom of the picture.
          </p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.84rem] print:mt-2 print:text-[8pt]">
            {TURNS.map(([moves, what]) => (
              <div key={moves} className="contents">
                <dt className="font-mono font-semibold whitespace-pre">{moves}</dt>
                <dd className="text-ink-2">{what}</dd>
              </div>
            ))}
          </dl>
          <Heading>2-look CMLL, first look: bring yellow to the top of all four corners</Heading>
          <ul className="grid gap-x-5 gap-y-3 sm:grid-cols-2 print:grid-cols-2 print:gap-y-2">
            {TWIST_ALGS.map((t) => (
              <Case
                key={t.group}
                name={GROUP_BY_ID[t.group].name}
                alg={t.alg}
                picture={
                  puzzle && (
                    <CornerDiagram corners={caseCorners(puzzle, t.alg)} yellowOnly className={picture} label={GROUP_BY_ID[t.group].name} />
                  )
                }
              >
                {t.hold}
              </Case>
            ))}
          </ul>
          <Heading>2-look CMLL, second look: move the corners to their places</Heading>
          <ul className="grid gap-x-5 gap-y-3 sm:grid-cols-2 print:grid-cols-2">
            {PLACE_ALGS.map((p) => (
              <Case
                key={p.id}
                name={p.name}
                alg={p.alg}
                picture={puzzle && <CaseDiagram puzzle={puzzle} kase={CASE_BY_ID[`o-${p.id}`]} className={picture} label={p.name} />}
              >
                {p.look}
              </Case>
            ))}
          </ul>
          <Heading>Last six edges: solve the arrow</Heading>
          <Note>
            First, turn <M>M</M> until yellow or white is on top. An edge is bad when its yellow or white side does not face up or
            down. Bad edges are pink in the pictures. Turn the top until you see one of these two arrows.{' '}
            <span className="other-pages">Page 4 shows the other patterns, and page 5 shows the rest of this step.</span>
          </Note>
          <ul className="grid gap-x-5 gap-y-3 sm:grid-cols-2 print:grid-cols-2">
            {ARROWS.map((c) => (
              <Case
                key={c.alg}
                name={c.name}
                alg={c.alg}
                picture={<EdgeCube bad={c.bad} className={picture} label={c.look} />}
              >
                {c.bad.includes('DF') ? 'The bottom-front edge is bad too.' : 'The bottom-front edge is good.'}
              </Case>
            ))}
          </ul>
        </Paper>

        <Paper n={2} title="All CMLL algorithms (1 of 2)">
          <p className="mt-3 text-[0.84rem] text-ink-2 print:mt-2 print:text-[8pt] print:leading-snug">
            The lines join stickers of the same colour, and they show where the names come from. A bar is on one side, a slash goes
            from corner to corner, and an X is two slashes. The L cases have no lines, because their names do not come from these
            patterns.
          </p>
          {(['s', 'as', 'l', 'u'] as const).map((g) => (
            <CornerCases key={g} puzzle={puzzle} group={g} />
          ))}
        </Paper>

        <Paper n={3} title="All CMLL algorithms (2 of 2)">
          {(['t', 'pi', 'h', 'o'] as const).map((g) => (
            <CornerCases key={g} puzzle={puzzle} group={g} />
          ))}
          <p className="mt-4 text-[0.76rem] text-ink-3 print:text-[7.5pt]">
            In the O cases, the arrow shows the two corners that must change places. Case names and algorithms: SpeedCubeDB. A <span className="font-mono">U</span> turn at the start brings the case to the correct side.
          </p>
        </Paper>

        <Paper n={4} title="Last six edges, part 1: fix the bad edges (EO, or 4a)">
          <ol className="mt-3 mb-6 list-decimal space-y-1 pl-5 text-[0.92rem] text-ink-2 print:mt-2 print:mb-[8mm] print:text-[9pt]">
            <li>
              Turn <M>M</M> until yellow or white is on top.
            </li>
            <li>
              Find the bad edges. An edge is bad when its yellow or white side does not face up or down. In the pictures, bad edges
              are pink.
            </li>
            <li>Turn the top layer until your cube looks like a picture. Do the moves next to it, and follow the line.</li>
            <li>Turn the top layer again until your cube looks like a picture there, and do those moves.</li>
          </ol>
          <BadEdgesMap />
          <p className="mt-6 text-[0.92rem] text-ink-2 print:mt-[8mm] print:text-[9pt]">
            <strong className="text-ink">Tip:</strong> you do not need to check the edge at the bottom-back. The five edges that you
            can see from the front are always enough to find your picture.
          </p>
        </Paper>

        <Paper n={5} title="Last six edges, parts 2 and 3">
          <Heading>Part 2: the left and right edges (4b)</Heading>
          <Note>
            These pictures show the top layer from above. The single squares are the bottom edges: the back one is at the top of the
            picture, and the front one is at the bottom. Turn the top layer until the two corners with red are on the left. The red
            square is the yellow-red edge, and the orange square is the yellow-orange edge. If one of them is on the left or right, and the other one is at the front or
            back of the top layer, do <M>M2</M> first and look again.
          </Note>
          <Tiles
            puzzle={puzzle}
            algs={SHEET_SIDES}
            picture={(s, alg) => (
              <EdgeDiagram state={s} className="h-full" label={`Yellow-red and yellow-orange edges, solved with ${alg}`} />
            )}
          />
          <Heading>Part 3: the middle slice (4c)</Heading>
          <Note>
            Turn the top layer until the corners are correct. If white is on top, do <M>M2</M> first. The pictures show only the
            middle slice, seen from the right side of the cube, so the front is on the left. The arrows show where each edge must go.
          </Note>
          <Tiles
            puzzle={puzzle}
            algs={SHEET_SLICE}
            picture={(s, alg) => <SliceDiagram state={s} className="h-full" label={`Middle slice, solved with ${alg}`} />}
          />
        </Paper>
      </div>

      <section className="mt-12 print:hidden">
        <h2 id="pictures" className="scroll-mt-20 text-[1.5rem] font-semibold">
          Save the algorithms as pictures
        </h2>
        <p className="mt-2 text-ink-2">Open a picture, and save it on your phone or computer. You can share it too.</p>
        <ul className="mt-5 grid items-start gap-5 sm:grid-cols-3">
          {TO_SAVE.map(({ src, width, height, name, alt }) => (
            <li key={src}>
              <a href={src} target="_blank" rel="noreferrer" className="block">
                <img src={src} width={width} height={height} alt={alt} loading="lazy" className="h-auto w-full rounded-xl border border-line bg-white" />
                <span className="mt-2 block font-medium underline decoration-line underline-offset-3">{name}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  )
}
