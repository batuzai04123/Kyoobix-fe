import { Link } from 'react-router-dom'
import { LessonPage } from '../../app/Shell'
import { Alg, Callout } from '../../components/Bits'
import { CaseGallery } from '../../components/CaseGallery'
import { CornerDiagram } from '../../components/CornerDiagram'
import { CubeStage } from '../../components/CubeStage'
import {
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
    <LessonPage
      path="/cmll/the-step"
      lead="Both blocks stand. Four corners are left on top, and six edges. The corners go first, with one memorised sequence. This is the only step of Roux you learn by heart."
    >
      <figure className="overflow-hidden rounded-xl border border-line bg-white p-3">
        <CubeStage scramble="" moves={NO_MOVES} mask={STEP_MASKS.cmll} home="right" label="Top corners" className="h-[21rem]" />
      </figure>

      <h2>What CMLL means</h2>
      <p>
        Corners of the last layer, with the <strong>M</strong> slice left free. The six edges not yet solved (four on
        top and two at the bottom of the middle slice) may be moved around as the sequence likes. That freedom is why
        these sequences are short: ten moves on average, and as few as six.
      </p>

      <h2>Two jobs</h2>
      <p>Each corner has to be right in two ways:</p>
      <ul>
        <li>
          <strong>twisted</strong> so that yellow is on top, and
        </li>
        <li>
          <strong>in its place</strong> next to the correct neighbours.
        </li>
      </ul>
      <p>
        "In its place" is only about the corners compared with each other. If all four fit together but sit a quarter
        turn away from the blocks, they are solved. The last step puts that right with a U turn it needs anyway.
      </p>

      <h2>Two ways to do it</h2>
      <figure className="overflow-hidden rounded-xl border border-line bg-white">
        <table className="w-full border-collapse text-left text-[0.94rem]">
          <thead>
            <tr className="border-b border-line text-ink-3">
              <th className="px-4 py-2.5 font-medium" />
              <th className="px-4 py-2.5 font-medium">Two looks</th>
              <th className="px-4 py-2.5 font-medium">One look</th>
            </tr>
          </thead>
          <tbody className="[&_td]:px-4 [&_td]:py-2.5 [&_tr]:border-b [&_tr]:border-line [&_tr:last-child]:border-0">
            <tr>
              <td className="font-medium">How</td>
              <td>Twist all four, look again, then place them</td>
              <td>Both in a single sequence</td>
            </tr>
            <tr>
              <td className="font-medium">Sequences to learn</td>
              <td>9</td>
              <td>42</td>
            </tr>
            <tr>
              <td className="font-medium">Average moves</td>
              <td>19.4</td>
              <td>9.8</td>
            </tr>
            <tr>
              <td className="font-medium">Good for</td>
              <td>Your first months; any speed down to about 20 seconds</td>
              <td>Going faster than that, one group at a time</td>
            </tr>
          </tbody>
        </table>
      </figure>
      <p>
        Start with two looks. None of it is wasted: the two "place" sequences are part of the full set, and the seven
        "twist" patterns are the seven groups the 42 cases are sorted by.
      </p>

      <Callout tone="tip">
        <p>
          If you come from CFOP you may already know most of the nine: they are the corner cases of two-look OLL and
          PLL. Use the ones in your hands. Any sequence that solves the corners without disturbing the blocks is fine.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function ReadingTheTop() {
  const puzzle = usePuzzle()
  return (
    <LessonPage
      path="/cmll/reading-the-top"
      lead="Look at yellow and nothing else. Count the corners with yellow on top, then see where the others show it. There are only eight pictures."
    >
      <h2>Count first</h2>
      <ul>
        <li>
          <strong>Four on top:</strong> O. No twisting needed.
        </li>
        <li>
          <strong>Two on top:</strong> diagonal is L. Next to each other is U or T.
        </li>
        <li>
          <strong>One on top:</strong> Sune or Anti-Sune.
        </li>
        <li>
          <strong>None on top:</strong> H or Pi.
        </li>
      </ul>
      <p>Three on top cannot happen. If you see it, a corner was twisted by hand or the cube was put together wrong.</p>

      <h2>The eight pictures</h2>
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
        The diagrams show the top from above, green side towards you, with the side stickers folded outwards.
      </p>

      <h2>Telling the twins apart</h2>
      <p>
        <strong>U and T:</strong> look at the two corners without yellow on top. Same side: U. Opposite sides: T.
      </p>
      <p>
        <strong>Sune and Anti-Sune:</strong> turn the top until no yellow is visible in front. In Sune the yellow top is
        then at the front-right; in Anti-Sune it is at the front-left.
      </p>
      <p>
        <strong>H and Pi:</strong> look for two yellows side by side. If the opposite face has two as well: H. If not:
        Pi.
      </p>

      <Callout tone="tip">
        <p>
          The <Link to="/cmll/trainer">corner trainer</Link> has a drill for this, "Name the pattern". Aim for under a
          second, right every time, before learning any sequence beyond the first nine.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function TwoLookTwist() {
  return (
    <LessonPage
      path="/cmll/two-look-twist"
      lead="First look: seven patterns, seven sequences. After it, every corner has yellow on top. Where each corner sits does not matter yet."
    >
      <CaseGallery
        title="Twist the corners"
        mask={TWIST_MASK}
        cases={TWIST_ALGS.map((t) => ({
          look: `${GROUP_BY_ID[t.group].name}: ${t.hold}`,
          alg: t.alg,
          note: t.note,
        }))}
      />

      <h2>Hold it right before you start</h2>
      <p>
        Each sequence expects the pattern at one angle, written next to it. Turn the top until it matches; that U turn
        costs nothing in practice because you make it while recognising. If the wrong angle slips through, the corners
        come out in another pattern but nothing is lost: read it again and carry on.
      </p>

      <h2>In what order to learn them</h2>
      <ol>
        <li>
          <strong>Sune and Anti-Sune.</strong> With only these two you can already twist any pattern, by repeating them.
          Start solving whole cubes with just Sune.
        </li>
        <li>
          <strong>T and L.</strong> The L sequence is the T sequence run backwards, so you learn both at once.
        </li>
        <li>
          <strong>Pi and U.</strong>
        </li>
        <li>
          <strong>H.</strong> The rarest, and it is a Sune with an extra piece.
        </li>
      </ol>

      <Callout title="Watch the blocks, not the edges">
        <p>
          While the sequence runs, the blocks break open and close again. The top edges end up shuffled. That is
          expected. After the last turn check one thing: both blocks whole.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function TwoLookPlace() {
  return (
    <LessonPage
      path="/cmll/two-look-place"
      lead="Second look: yellow is on top everywhere, and the corners need to change places. There are two cases, and one time in six there is nothing to do."
    >
      <h2>Find the matching pair</h2>
      <p>
        Look at the side stickers of the corners, two on each side of the cube. If one side shows <strong>two of the
        same colour</strong>, those two corners belong next to each other. The two on the other side have to swap.
      </p>
      <ul>
        <li>
          <strong>Every side matches:</strong> solved. Go to the last six edges.
        </li>
        <li>
          <strong>One side matches:</strong> neighbours swap. Turn the top so the matching side is on the left.
        </li>
        <li>
          <strong>No side matches:</strong> diagonals swap. Any angle.
        </li>
      </ul>

      <CaseGallery
        title="Place the corners"
        mask={STEP_MASKS.cmll}
        cases={PLACE_ALGS.map((a) => ({ look: `${a.name}. ${a.look}`, alg: a.alg }))}
      />

      <h2>How often each one comes</h2>
      <p>
        Neighbours: four times in six. Diagonals: once in six. Already solved: once in six. So learn the first one well.
        It is thirteen moves without a regrip.
      </p>

      <h2>See it earlier</h2>
      <p>
        You can look for the matching pair while the twist sequence is finishing: the last two or three turns are{' '}
        <Alg>U2 R'</Alg> or similar and need no attention. Whoever does this turns two looks into one and a half.
      </p>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

const ANSWER = { same: 'same', opposite: 'opposite', neighbour: 'other' }

export function Recognition() {
  const puzzle = usePuzzle()
  return (
    <LessonPage
      path="/cmll/recognition"
      lead="One look means knowing which of 42 cases you have before turning. You never need to see the back or the left of the cube to do it: three stickers are always enough."
    >
      <h2>First the group, then three stickers</h2>
      <ol>
        <li>
          <strong>Yellow gives the group.</strong> You can do this already.
        </li>
        <li>
          <strong>Turn the top to the group's angle.</strong> Always the same one, so your eyes learn where to go.
        </li>
        <li>
          <strong>Compare.</strong> Take the first sticker. Is the second one the same colour, the opposite colour, or
          one of the other two? Then the same for the third.
        </li>
      </ol>
      <p>
        "Opposite" means green with blue, or red with orange. You never ask which colour a sticker is, only how two
        stickers relate. So it works the same whatever way the top is turned, and there is nothing to relearn if you
        ever change which colour you start with.
      </p>

      {CMLL_GROUPS.filter((g) => g.id !== 'o').map((g) => {
        const cases = CMLL_CASES.filter((c) => c.group === g.id)
        const marks = RECOGNITION[g.id]
        return (
          <figure key={g.id} className="overflow-hidden rounded-xl border border-line bg-white">
            <figcaption className="border-b border-line px-5 py-3">
              <span className="font-semibold">{g.name}</span>
              <span className="mt-0.5 block text-[0.86rem] text-ink-2">
                1 is {stickerWords(marks[0])}. Compare it with 2, {stickerWords(marks[1])}, and 3, {stickerWords(marks[2])}.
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
        The O group is the "place" step you know: compare the two front corners. Opposite colours in front means
        diagonals swap; anything else means neighbours swap.
      </p>

      <Callout title="Other systems exist">
        <p>
          Many solvers recognise cases by whole patterns, such as bars, columns or slashes; that is where the case names
          come from. Use the three stickers to start. The pattern will appear on its own once you have seen a case often
          enough.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function Memory() {
  return (
    <LessonPage
      path="/cmll/memory"
      lead="Learning 42 sequences is not hard. Keeping them apart in week six is. A little order at the start saves most of the trouble."
    >
      <h2>One group at a time, in this order</h2>
      <ol>
        <li>
          <strong>O</strong> (2 cases). You know both from two-look.
        </li>
        <li>
          <strong>Sune and Anti-Sune</strong> (12). Learn a Sune case and its Anti-Sune partner together.
        </li>
        <li>
          <strong>T, U, L</strong> (18). Mostly short, and built from the same few pieces.
        </li>
        <li>
          <strong>Pi</strong> (6).
        </li>
        <li>
          <strong>H</strong> (4). Half as common as the others, so last.
        </li>
      </ol>
      <p>
        You can use a group in real solves as soon as you have all of its cases. Until then, two looks for the rest. There
        is never a time when you cannot finish a solve.
      </p>

      <h2>A new sequence, from page to fingers</h2>
      <ol>
        <li>Watch it on the cube in the <Link to="/cmll/cases">case list</Link>. See what happens to the blocks.</li>
        <li>
          Say it in pieces of three or four turns, not letter by letter. <Alg>R U R' U'</Alg> is one word.
        </li>
        <li>Turn it slowly ten times without looking at the text.</li>
        <li>Set the case up again and solve it, so your hands meet it from the picture and not from the last sequence.</li>
        <li>Mark it as "Learning" and let the trainer bring it back.</li>
      </ol>
      <p>Two or three new cases a day is plenty. The whole set takes most people one to two months.</p>

      <h2>Keeping them</h2>
      <p>
        The trainer shows cases you missed more often and settled ones less often. Ten minutes a day keeps everything
        alive. A case is "Known" when you have recognised and turned it from memory on three different days.
      </p>

      <Callout tone="warn">
        <p>
          Changing a sequence because a faster one was posted somewhere. Two sequences for one case get mixed up under
          pressure. Change only if yours hurts your hands or needs a regrip, and then drill the new one until the old
          one is gone.
        </p>
      </Callout>
    </LessonPage>
  )
}
