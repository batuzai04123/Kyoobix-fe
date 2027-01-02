import { Link } from 'react-router-dom'
import { SHEET } from '../../app/curriculum'
import { Lesson, Sub } from '../../app/StepPage'
import { Alg, Callout } from '../../components/Bits'
import { CaseGallery } from '../../components/CaseGallery'
import { CaseDiagram, CornerDiagram } from '../../components/CornerDiagram'
import { CubeStage } from '../../components/CubeStage'
import {
  CASE_BY_ID,
  CMLL_CASES,
  CMLL_GROUPS,
  GROUP_BY_ID,
  PLACE_ALGS,
  RECOGNITION,
  TWIST_ALGS,
  caseCorners,
  readRelations,
  stickerWords,
} from '../../content/cmll'
import { STEP_MASKS, TWIST_MASK } from '../../cube/mask'
import { usePuzzle } from '../../lib/usePuzzle'

const NO_MOVES: readonly string[] = []

/* ------------------------------------------------------------------ */

export function TheStep() {
  return (
    <Lesson
      id="the-step"
      lead="Both blocks are finished. Now you solve the four top corners with an algorithm: a list of moves that you memorise. This is the only step of Roux where you must memorise moves."
    >
      <figure className="overflow-hidden rounded-xl border border-line bg-white p-3">
        <CubeStage scramble="" moves={NO_MOVES} mask={STEP_MASKS.cmll} home="right" label="Top corners" className="h-[21rem]" />
      </figure>

      <Sub>What CMLL means</Sub>
      <p>
        CMLL means "corners of the last layer, and the <strong>M</strong> slice can change". The six edges that are not
        solved yet can move to any place. You will solve them in the next step. Because of this, the algorithms are short.
        They have about ten moves on average, and the shortest has six.
      </p>

      <Sub>Two things to fix</Sub>
      <p>Each corner needs two things:</p>
      <ul>
        <li>
          <strong>Yellow on top.</strong> If yellow is not on top, the corner is twisted.
        </li>
        <li>
          <strong>The correct place</strong>, next to the correct corners.
        </li>
      </ul>
      <p>
        Look only at the four corners when you check their places. If they match each other but the top layer still needs a
        U turn, the corners are solved. You can do that U turn in the last step.
      </p>

      <Sub>Two ways to do it</Sub>
      <figure className="overflow-hidden rounded-xl border border-line bg-white">
        <table className="w-full border-collapse text-left text-[0.94rem]">
          <thead>
            <tr className="border-b border-line text-ink-3">
              <th className="px-2.5 py-2.5 font-medium sm:px-4" />
              <th className="px-2.5 py-2.5 font-medium sm:px-4">Two looks</th>
              <th className="px-2.5 py-2.5 font-medium sm:px-4">One look</th>
            </tr>
          </thead>
          <tbody className="[&_td]:px-2.5 [&_td]:py-2.5 sm:[&_td]:px-4 [&_tr]:border-b [&_tr]:border-line [&_tr:last-child]:border-0">
            <tr>
              <td className="font-medium">How it works</td>
              <td>Twist the corners, look again, then put them in place</td>
              <td>Do both with one algorithm</td>
            </tr>
            <tr>
              <td className="font-medium">Algorithms to learn</td>
              <td>9</td>
              <td>42</td>
            </tr>
            <tr>
              <td className="font-medium">Average moves</td>
              <td>19.4</td>
              <td>9.8</td>
            </tr>
            <tr>
              <td className="font-medium">Best for</td>
              <td>Your first months, until you solve in about 20 seconds</td>
              <td>Faster solvers, who learn one group at a time</td>
            </tr>
          </tbody>
        </table>
      </figure>
      <p>
        Start with two looks. It also helps you later. The two algorithms that put the corners in place are part of the 42.
        And the seven patterns that you learn first are the same groups that we use for the 42 cases.
      </p>

      <Callout tone="tip">
        <p>
          If you already use CFOP, you may know most of these nine algorithms from two-look OLL and PLL. You can use the ones
          you know, if they solve the corners and do not break the blocks.
        </p>
      </Callout>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function ReadingTheTop() {
  const puzzle = usePuzzle()
  return (
    <Lesson
      id="reading-the-top"
      lead="Look only at the yellow stickers of the corners. Count how many have yellow on top. Then see where the other yellow stickers are. There are only eight patterns."
    >
      <Sub>Count the corners with yellow on top</Sub>
      <ul>
        <li>
          <strong>Four:</strong> the pattern is O. You do not need to twist any corner.
        </li>
        <li>
          <strong>Two:</strong> if they are diagonal, the pattern is L. If they are next to each other, it is U or T.
        </li>
        <li>
          <strong>One:</strong> the pattern is Sune or Anti-Sune.
        </li>
        <li>
          <strong>None:</strong> the pattern is H or Pi.
        </li>
      </ul>
      <p>
        You can never have exactly three. If you see three, someone twisted a corner by hand, or the cube was put together
        the wrong way.
      </p>

      <Sub>The eight patterns</Sub>
      <div className="wide-block grid gap-3 sm:grid-cols-2">
        {CMLL_GROUPS.map((g) => (
          <div key={g.id} className="!mt-0 flex items-center gap-4 rounded-xl border border-line bg-white p-4">
            {puzzle && (
              <CornerDiagram
                corners={caseCorners(puzzle, CMLL_CASES.find((c) => c.group === g.id)!.algs[0])}
                yellowOnly
                size={104}
                label={`${g.name} pattern`}
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {g.name}
                <span className="ml-2 text-[0.8rem] font-normal text-ink-3">{((100 * g.outOf27) / 27).toFixed(0)}% of solves</span>
              </p>
              <p className="mt-1 text-[0.88rem] leading-snug text-ink-2">{g.look}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="text-[0.88rem] text-ink-3">
        These pictures show the top of the cube from above, with the green side near you. The small stickers around the
        square are the stickers on the sides.
      </p>

      <Sub>Patterns that look similar</Sub>
      <p>
        <strong>U or T:</strong> look at the two corners without yellow on top. If their yellow stickers are on the same
        side, it is U. If they are on opposite sides, it is T.
      </p>
      <p>
        <strong>Sune or Anti-Sune:</strong> turn the top until you see no yellow on the front. If the corner with yellow on
        top is now at the front-right, it is Sune. If it is at the front-left, it is Anti-Sune.
      </p>
      <p>
        <strong>H or Pi:</strong> find two yellow stickers next to each other on one side. If the opposite side also has two,
        it is H. If not, it is Pi.
      </p>

      <Callout tone="tip">
        <p>
          Practise this in the <Link to="/cmll/trainer">corner trainer</Link> with "Name the pattern". Before you learn more
          than the first nine algorithms, try to answer correctly in less than one second.
        </p>
      </Callout>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function TwoLookTwist() {
  return (
    <Lesson
      id="two-look-twist"
      lead="In the first look, you learn seven algorithms for seven patterns. After it, every corner has yellow on top. The corners do not have to be in the correct places yet."
    >
      <CaseGallery
        title="Twist the corners"
        mask={TWIST_MASK}
        cases={TWIST_ALGS.map((t) => ({
          look: `${GROUP_BY_ID[t.group].name}. ${t.hold}`,
          alg: t.alg,
          note: t.note,
        }))}
      />

      <Sub>Hold the cube correctly before you start</Sub>
      <p>
        Each algorithm works only when you hold the pattern the correct way. The text next to it tells you how. Turn the top
        layer until it matches. If you start the wrong way, you will get another pattern, but the blocks are still fine. Look
        at the new pattern and try again.
      </p>

      <Sub>Which ones to learn first</Sub>
      <ol>
        <li>
          <strong>Sune and Anti-Sune.</strong> If you repeat these two, you can solve every pattern. So you can start to solve
          full cubes with only Sune.
        </li>
        <li>
          <strong>T and L.</strong> The L algorithm is the T algorithm done backwards, so learn them together.
        </li>
        <li>
          <strong>Pi and U.</strong>
        </li>
        <li>
          <strong>H.</strong> You will see this one the least. It is Sune with four extra moves.
        </li>
      </ol>

      <Callout title="The blocks break and come back">
        <p>
          During an algorithm, the blocks open for a moment and then close again. The top edges will be mixed at the end. This
          is normal. After the last turn, check only that both blocks are complete.
        </p>
      </Callout>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

const SWAPS = [
  { id: 'o-adjacent', text: 'One side matches. Here it is the left side, with two blue stickers. Swap the two corners on the right.' },
  { id: 'o-diagonal', text: 'No side matches. Swap two diagonal corners.' },
]

export function TwoLookPlace() {
  const puzzle = usePuzzle()
  return (
    <Lesson
      id="two-look-place"
      lead="In the second look, yellow is on top of every corner, but some corners may need to change places. There are only two cases. In one of six solves, you do not need to do anything."
    >
      <Sub>Look for two stickers of the same colour</Sub>
      <p>
        Look at the corner stickers on each side of the cube. Each side has two of them. If one side has{' '}
        <strong>two stickers of the same colour</strong>, those two corners are correct. The two corners on the opposite side
        need to swap.
      </p>
      <ul>
        <li>
          <strong>All four sides match:</strong> the corners are solved. Go to the last six edges.
        </li>
        <li>
          <strong>One side matches:</strong> swap two corners that are next to each other. First turn the top until the
          matching side is on the left.
        </li>
        <li>
          <strong>No side matches:</strong> swap two diagonal corners. You can start from any side.
        </li>
      </ul>
      <figure className="grid gap-x-6 gap-y-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-2">
        {SWAPS.map((s) => (
          <div key={s.id} className="flex items-center gap-4">
            <span className="size-[112px] shrink-0">{puzzle && <CaseDiagram puzzle={puzzle} kase={CASE_BY_ID[s.id]} size={112} />}</span>
            <p className="text-[0.88rem] leading-snug text-ink-2">{s.text}</p>
          </div>
        ))}
      </figure>

      <CaseGallery
        title="Put the corners in place"
        mask={STEP_MASKS.cmll}
        cases={PLACE_ALGS.map((a) => ({ look: `${a.name}. ${a.look}`, alg: a.alg }))}
      />

      <Sub>How often you see each case</Sub>
      <p>
        You swap corners next to each other in four of six solves. You swap diagonal corners in one of six. In one of six, the
        corners are already solved. So learn the first algorithm very well. It has 13 moves, and you do not need to change how
        you hold the cube.
      </p>

      <Sub>Look early to save time</Sub>
      <p>
        You can look for the matching side while you do the last two or three turns of the twist algorithm. You already know
        these turns, so you do not have to watch them.
      </p>

      <Sub>All nine on one page</Sub>
      <p>
        Now you have seen all nine algorithms for two looks. They are together on the first page of the{' '}
        <Link to={SHEET.path}>algorithm sheet</Link>. Print it, or save it as a picture on your phone, and keep it next to you when
        you practise.
      </p>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

const ANSWER = { same: 'same', opposite: 'opposite', neighbour: 'other' }

/** One case for each kind of name. */
const PATTERNS = [
  's-left-bar', 's-right-bar', 's-columns', 's-up-slash', 's-down-slash', 's-x', 't-bottom-row-2', 't-bottom-row-1', 't-rows',
]

export function Recognition() {
  const puzzle = usePuzzle()
  return (
    <Lesson
      id="recognition"
      lead="To solve the corners in one look, you must know which of the 42 cases you have. You only need to compare three stickers, and you never need to look at the back or the left side."
    >
      <Sub>First find the group, then compare three stickers</Sub>
      <ol>
        <li>
          <strong>Find the group.</strong> Look at the yellow stickers, as you did before.
        </li>
        <li>
          <strong>Turn the top to the correct position for that group.</strong> Always use the same position, so you always
          look in the same places.
        </li>
        <li>
          <strong>Compare the stickers.</strong> Look at sticker 1. Is sticker 2 the same colour, the opposite colour, or
          another colour? Then ask the same question about sticker 3.
        </li>
      </ol>
      <p>
        Opposite colours are green and blue, or red and orange. You do not need to remember which colours you see. You only
        need to know if they are the same, opposite or something else. This works in every position of the top layer.
      </p>

      {CMLL_GROUPS.filter((g) => g.id !== 'o').map((g) => {
        const cases = CMLL_CASES.filter((c) => c.group === g.id)
        const marks = RECOGNITION[g.id]
        return (
          <figure key={g.id} className="overflow-hidden rounded-xl border border-line bg-white">
            <figcaption className="border-b border-line px-5 py-3">
              <span className="font-semibold">{g.name}</span>
              <span className="mt-0.5 block text-[0.86rem] text-ink-2">
                Sticker 1 is {stickerWords(marks[0])}. Compare it with sticker 2, {stickerWords(marks[1])}, and sticker 3,{' '}
                {stickerWords(marks[2])}.
              </span>
            </figcaption>
            <div className="grid grid-cols-2 gap-x-2 gap-y-4 p-4 sm:grid-cols-3 wide:grid-cols-6">
              {puzzle &&
                cases.map((c) => {
                  const corners = caseCorners(puzzle, c.algs[0])
                  const [a, b] = readRelations(g.id, corners)
                  return (
                    <div key={c.id} className="flex flex-col items-center text-center">
                      <CornerDiagram corners={corners} marks={marks} size={116} label={c.name} />
                      <p className="mt-1.5 text-[0.84rem] font-medium">{c.name}</p>
                      <p className="text-[0.8rem] text-ink-3">
                        2 {ANSWER[a]}, 3 {ANSWER[b]}
                      </p>
                    </div>
                  )
                })}
            </div>
          </figure>
        )
      })}
      <p>
        You already know how to solve the O group from the second look. To recognise it, compare the two stickers on the front.
        If they are opposite colours, swap the diagonal corners. If not, swap two corners that are next to each other.
      </p>

      <Sub>Where the names come from</Sub>
      <p>
        Most names describe a pattern of four stickers, one on each corner. In the groups Pi and H, look at the top of all four
        corners. In Sune, Anti-Sune, U and T, look at the top of the two back corners and at the front of the two front corners.
        Find the stickers that have the same colour, and think of a line between them:
      </p>
      <figure className="rounded-xl border border-line bg-white p-4">
        <div className="grid grid-cols-3 gap-x-2 gap-y-4 wide:grid-cols-6">
          {PATTERNS.map((id) => (
            <div key={id} className="flex flex-col items-center text-center">
              {puzzle && <CaseDiagram puzzle={puzzle} kase={CASE_BY_ID[id]} size={92} className="h-auto w-[76px] sm:w-[92px]" />}
              <p className="mt-1.5 text-[0.84rem] font-medium">{CASE_BY_ID[id].name}</p>
              <p className="text-[0.8rem] text-ink-3">{GROUP_BY_ID[CASE_BY_ID[id].group].name}</p>
            </div>
          ))}
        </div>
      </figure>
      <p>
        The names of the O cases say which corners must change places. The names of the L cases do not come from these patterns.
      </p>
      <p>
        Many solvers recognise a case by its pattern. Start with the three stickers. After you see a case many times, you will
        recognise its pattern too. You can see the lines for every case in <Link to="/cmll/cases">All 42 cases</Link>.
      </p>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function Memory() {
  return (
    <Lesson
      id="memory"
      lead="It is not very hard to learn 42 algorithms. It is harder to remember them all and not mix them up. A good plan helps."
    >
      <Sub>Learn one group at a time, in this order</Sub>
      <ol>
        <li>
          <strong>O</strong> (2 cases). You know both from the two-look method.
        </li>
        <li>
          <strong>Sune and Anti-Sune</strong> (12 cases). Learn each Sune case together with its matching Anti-Sune case.
        </li>
        <li>
          <strong>T, U and L</strong> (18 cases). Most of them are short, and they use similar moves.
        </li>
        <li>
          <strong>Pi</strong> (6 cases).
        </li>
        <li>
          <strong>H</strong> (4 cases). You see this group half as often as the others, so learn it last.
        </li>
      </ol>
      <p>
        When you know all the cases of a group, start to use it in your solves. For the other groups, keep using two looks. So
        you can always finish the cube.
      </p>
      <p>
        You do not have to learn all 42. With <Link to="/second-block#two-corner-rule">the two-corner rule</Link>, the corners
        are always an O, L or Pi case. So you can learn L and Pi first, and leave out the other groups.
      </p>

      <Sub>How to learn a new algorithm</Sub>
      <ol>
        <li>Watch it in the <Link to="/cmll/cases">case list</Link>. See how the blocks open and close.</li>
        <li>
          Learn it in small parts of three or four moves. For example, remember <Alg>R U R' U'</Alg> as one part.
        </li>
        <li>Turn it slowly ten times without reading it.</li>
        <li>Set up the case again. Look at the pattern first, and then solve it.</li>
        <li>Mark it as "Learning". Then you can practise it in the Advanced trainer.</li>
      </ol>
      <p>Two or three new cases a day are enough. Most people need one or two months to learn all of them.</p>

      <Sub>How to remember them</Sub>
      <p>
        The trainer shows you the cases that you missed more often. Practise for ten minutes a day. Mark a case as "Known" when
        you solved it from memory on three different days.
      </p>
      <p>
        Some people like to learn from paper. You can <Link to={SHEET.path}>print all 42 cases</Link> and mark the ones that you
        know.
      </p>

      <Callout tone="warn">
        <p>
          Do not change an algorithm only because someone says that another one is faster. If you know two algorithms for the
          same case, you can mix them up in a solve. Change it only if it is uncomfortable for your hands. Then practise the new
          one until you no longer use the old one.
        </p>
      </Callout>
    </Lesson>
  )
}
