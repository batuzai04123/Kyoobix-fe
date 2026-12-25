import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { LessonPage } from '../../app/Shell'
import { AlgDemo } from '../../components/AlgDemo'
import { Alg, Callout } from '../../components/Bits'
import { CaseGallery } from '../../components/CaseGallery'
import { CubeStage } from '../../components/CubeStage'
import * as demo from '../../content/demosLse'
import type { LseGoal } from '../../cube/lse'
import { STEP_MASKS } from '../../cube/mask'
import { parseAlg } from '../../cube/moves'
import { lseMask } from '../../lib/lseMask'
import { usePuzzle } from '../../lib/usePuzzle'

const NO_MOVES: readonly string[] = []

/** Lights up what matters for one part of the step, whatever the position. */
function useLseMask(goal: LseGoal) {
  const puzzle = usePuzzle()
  return useMemo(
    () => (scramble: readonly string[], moves: readonly string[]) => lseMask(puzzle, goal, scramble, moves),
    [puzzle, goal],
  )
}

/* ------------------------------------------------------------------ */

export function WhatsLeft() {
  return (
    <LessonPage
      path="/last-six-edges/whats-left"
      lead="Six edges, four centres, two kinds of turn. This is the part of Roux people fall in love with, and almost nothing in it has to be memorised."
    >
      <figure className="overflow-hidden rounded-xl border border-line bg-white p-3">
        <CubeStage scramble="" moves={NO_MOVES} mask={STEP_MASKS.lse} home="right" label="Last six edges" className="h-[21rem]" />
      </figure>

      <h2>What is still unsolved</h2>
      <ul>
        <li>the four edges on top, all with a yellow side;</li>
        <li>the two edges at the bottom of the middle slice, white-green and white-blue;</li>
        <li>the four centres that ride on that slice: yellow, green, white and blue.</li>
      </ul>
      <p>
        <Alg>M</Alg> and <Alg>U</Alg> move all of these and nothing else, apart from turning the finished corners round
        together. So you cannot break anything. Whatever happens, both blocks and the corners survive.
      </p>

      <h2>A small world</h2>
      <p>
        Everything you can reach with those two turns is 184,320 positions. That is small enough for this app to know the
        shortest way out of every single one. On average it is 11 moves. Solving it in the three parts below takes about
        13, so there is very little to lose by being methodical.
      </p>

      <h2>The three parts</h2>
      <ol>
        <li>
          <strong>Orient (called 4a).</strong> Turn every edge the right way round. About 6 moves.
        </li>
        <li>
          <strong>Left and right edges (4b).</strong> Put yellow-red and yellow-orange between their corners. About 4
          moves.
        </li>
        <li>
          <strong>The middle slice (4c).</strong> The four edges left and the centres. About 4 moves.
        </li>
      </ol>
      <AlgDemo {...demo.LSE_SOLVE} mask={STEP_MASKS.lse} home="right" showMap={false} />
      <p>Do not worry about following it yet. Each part gets its own lesson. Just notice the rhythm: M, U, M, U.</p>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function TurningM() {
  return (
    <LessonPage
      path="/last-six-edges/turning-m"
      lead="Half of the last step is slice turns, and the blocks use them too. They feel clumsy for a week and natural for the rest of your life. Give them that week."
    >
      <h2>Which way is which</h2>
      <p>
        <Alg>M</Alg> follows <Alg>L</Alg>: the front goes down. <Alg>M'</Alg> goes the other way: the front goes up. You
        will use <Alg>M'</Alg> and <Alg>M2</Alg> far more than <Alg>M</Alg>, because pulling the slice
        towards you from behind is the natural direction for your fingers.
      </p>

      <h2>How to hold it</h2>
      <ul>
        <li>Thumbs on the front, on the left and right blocks. They hold the cube still and never leave.</li>
        <li>Index fingers on the top layer, ready for U turns.</li>
        <li>
          Left ring finger behind the cube, on the bottom back edge of the slice. This is the finger that does{' '}
          <Alg>M'</Alg>: pull down and towards you, under the cube.
        </li>
      </ul>

      <h2>M2 in one movement</h2>
      <p>
        <Alg>M2</Alg> is two <Alg>M'</Alg> flicks by two different fingers: ring first, middle finger straight after. It
        should sound like one click, not two. Practise it alone until it does.
      </p>

      <h2>Loosen your grip</h2>
      <p>
        A slice locks when the outer layers squeeze it. If it catches, you are pressing the sides together. Hold the cube
        as if it were an egg. If it still catches, the cube is probably too tight, and that is worth adjusting before you
        practise bad habits around it.
      </p>

      <h2>Four drills</h2>
      <ol>
        <li>
          <Alg>M2 U M2 U</Alg> over and over. Listen for an even rhythm.
        </li>
        <li>
          <Alg>M' U M' U</Alg> over and over. After four rounds, sixteen turns, the cube is back where it started.
        </li>
        <li>
          <Alg>M U2 M' U2</Alg>. Three rounds bring you back. This is the most common ending.
        </li>
        <li>The same three with U turned by the other hand.</li>
      </ol>

      <Callout tone="warn">
        <p>
          Turning M with your whole wrist, by rotating the right side of the cube against the left. It works, it is slow,
          and it is hard to unlearn.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function GoodAndBad() {
  const maskOf = useLseMask('4a')
  return (
    <LessonPage
      path="/last-six-edges/good-and-bad"
      lead="Every edge is either the right way round or the wrong way round. Learn to see which at a glance and the first part of the step explains itself."
    >
      <h2>The rule</h2>
      <p>
        Each of the six edges has one side that is <strong>yellow or white</strong>. Look at the top and bottom of the
        cube, with the yellow or the white centre on top:
      </p>
      <ul>
        <li>
          yellow or white facing <strong>up or down</strong>: the edge is good;
        </li>
        <li>yellow or white facing sideways: the edge is bad.</li>
      </ul>
      <p>
        It does not matter which of the two it is. White on top next to a yellow centre is good. Whether an edge is in
        its place is a question for later.
      </p>

      <h2>If a side colour is on top</h2>
      <p>
        When the green or blue centre is on top, do one <Alg>M'</Alg> or <Alg>M</Alg> first. Only then does the rule
        apply. This happens in half of all solves, and strong solvers avoid it by choosing <Alg>R</Alg> or{' '}
        <Alg>r</Alg> at the end of the Second Block so that yellow or white lands on top.
      </p>

      <h2>What changes an edge</h2>
      <p>
        A U turn never does. An <Alg>M2</Alg> never does. Only a quarter turn of the slice does: the four edges it carries
        all change, and so do the centres you judge them by. That is why the solution is always a short dance of quarter
        slices with U turns in between, and why bad edges come in even numbers: 0, 2, 4 or 6.
      </p>

      <h2>See it</h2>
      <p>
        Below, only the bad edges are coloured. Play each one and watch the colours go out. While a green or blue centre
        is on top, no edge is marked, because the rule has no meaning there.
      </p>
      <CaseGallery title="Bad edges lit up" cases={demo.ORIENT_CASES.slice(0, 5)} maskOf={maskOf} />

      <h2>Checking the bottom</h2>
      <p>
        You can see all four top edges and the bottom front one. The bottom back one is hidden, but you never need to
        look: bad edges are even in number. Count the five you see. If the count is odd, the hidden one is bad.
      </p>

      <Callout tone="tip">
        <p>
          In the <Link to="/last-six-edges/trainer">trainer</Link>, choose "Orient" and switch "Light up bad edges" off.
          Say the count out loud, then switch it on to check. Twenty in a row and you have it.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function Orienting() {
  const maskOf = useLseMask('4a')
  return (
    <LessonPage
      path="/last-six-edges/orienting"
      lead="There is one shape that solves in three moves: the arrow. Every other case is turned into an arrow first."
    >
      <h2>The arrow</h2>
      <p>
        Three bad edges on top, one at the bottom. The three on top form an arrowhead, and the good one is the gap behind
        it. Turn the top so that the <strong>arrow points at the bad edge below</strong>: at the front if the bad one is
        at the bottom front, at the back if it is at the bottom back. Then:
      </p>
      <ul>
        <li>
          pointing to the back: <Alg>M U M'</Alg>
        </li>
        <li>
          pointing to the front: <Alg>M' U M'</Alg>
        </li>
      </ul>
      <p>
        <Alg>U'</Alg> in the middle works just as well. Remember that: it is the key to the advanced version later.
      </p>

      <h2>Every case, and its way to the arrow</h2>
      <CaseGallery title="Orienting" cases={demo.ORIENT_CASES} maskOf={maskOf} />
      <p>
        Look at the last three moves of each: always the arrow. So you do not learn nine sequences. You learn one, plus
        how to get to it.
      </p>

      <h2>How often each one comes</h2>
      <figure className="overflow-hidden rounded-xl border border-line bg-white">
        <table className="w-full border-collapse text-left text-[0.94rem]">
          <thead>
            <tr className="border-b border-line text-ink-3">
              <th className="px-4 py-2.5 font-medium">Bad on top, below</th>
              <th className="px-4 py-2.5 text-right font-medium">Chance</th>
              <th className="px-4 py-2.5 text-right font-medium">Moves</th>
            </tr>
          </thead>
          <tbody className="[&_td]:px-4 [&_td]:py-2 [&_tr]:border-b [&_tr]:border-line [&_tr:last-child]:border-0">
            {[
              ['3 and 1, the arrow', '25%', '3 or 4'],
              ['1 and 1', '25%', '7 or 8'],
              ['2 and 2', '19%', '5 to 8'],
              ['2 and 0', '19%', '7 or 8'],
              ['4 and 0', '3%', '7'],
              ['0 and 2', '3%', '7'],
              ['4 and 2', '3%', '11'],
              ['none', '3%', '0'],
            ].map(([a, b, c]) => (
              <tr key={a}>
                <td>{a}</td>
                <td className="text-right font-mono">{b}</td>
                <td className="text-right font-mono">{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
      <p className="text-[0.88rem] text-ink-3">
        Counted over every position with yellow or white on top. With green or blue on top, add the slice turn that
        brings yellow or white back.
      </p>

      <Callout title="Why everything goes through the arrow">
        <p>
          A quarter slice changes four edges: top front, top back, bottom front, bottom back. The arrow is exactly the
          shape where one such change, a U turn, and a second change leave nothing bad. Working backwards from
          "everything good", it is the first shape you meet.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function LeftRight() {
  const maskOf = useLseMask('4b')
  return (
    <LessonPage
      path="/last-six-edges/left-and-right"
      lead="All edges are good. Now yellow-red and yellow-orange go between their corners. Bring both to the bottom, line up, and lift them together."
    >
      <h2>The plan in one picture</h2>
      <p>
        <Alg>M2</Alg> swaps the top front and bottom front, and the top back and bottom back. If yellow-red and
        yellow-orange are both at the bottom, one in front and one at the back, and the top is turned so that each is
        directly below the gap between its own two corners, then <Alg>M2</Alg> places both in one go.
      </p>
      <ol>
        <li>
          <strong>Find them.</strong> Yellow-red and yellow-orange, nothing else.
        </li>
        <li>
          <strong>Get both to the bottom.</strong> One of them usually is already, or gets there on the way.
        </li>
        <li>
          <strong>Line up the corners.</strong> Turn the top until the two red-sided corners are above yellow-red.
        </li>
        <li>
          <Alg>M2</Alg>, and turn the top so red is on the left.
        </li>
      </ol>

      <CaseGallery title="Left and right edges" cases={demo.SIDE_CASES} maskOf={maskOf} />
      <p>
        The sequences stop when both edges sit between their corners. A last U turn brings them to the left and right;
        in a real solve it melts into the next part.
      </p>

      <h2>Keep every edge good</h2>
      <p>
        From now on quarter slices come in pairs with a <Alg>U2</Alg> between them, as in <Alg>M U2 M'</Alg>. The first
        one makes four edges bad, the <Alg>U2</Alg> changes nothing about which places are bad, and the second makes them
        good again. A <Alg>U</Alg> or <Alg>U'</Alg> between them would leave you with an arrow.
      </p>

      <Callout tone="warn">
        <p>
          Placing the edges by the side centres. During this part the top may be turned any way. The edges belong to the{' '}
          <strong>corners</strong>: yellow-red goes between the two corners with red on them, wherever those are.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function LastFour() {
  return (
    <LessonPage
      path="/last-six-edges/last-four"
      lead="Four edges and the centres of the middle slice. There are only 96 positions, and once the top is lined up, M and U2 solve them all."
    >
      <h2>Read it in two glances</h2>
      <ol>
        <li>
          <strong>Turn the top so left and right are home.</strong> Red on the left, orange on the right.
        </li>
        <li>
          <strong>Is yellow or white on top?</strong> Then look at the front: do the top-front edge and the front centre
          match? What about the bottom-front edge?
        </li>
      </ol>

      <CaseGallery title="The middle slice" cases={demo.LAST_FOUR_CASES} mask={STEP_MASKS.lse} />

      <h2>Most of them are one idea</h2>
      <p>
        <Alg>M U2 M' U2</Alg> moves three of the four edges round in a circle. Whichever way you begin, M or M', and with
        U2 first or last, you get the circle in a different direction and place. Two circles solve almost everything
        else. When you see three wrong edges and one right one, it is always a circle.
      </p>
      <p>
        If you get lost, do any <Alg>M' U2</Alg> pair and look again. It costs you two moves
        at the very most, and the position after it is often one you know.
      </p>

      <h2>Save the last turn</h2>
      <p>
        The final <Alg>U2</Alg> can often be moved to the beginning or cancelled with the turn that aligned the top. When
        you know a case well, try starting with the U turn that skips alignment altogether. The{' '}
        <Link to="/last-six-edges/trainer">trainer</Link> shows every shortest solution, which is the quickest way to
        discover these.
      </p>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function Joining() {
  return (
    <LessonPage
      path="/last-six-edges/joining"
      lead="Three parts, two seams. Fast endings are not faster in the hands. They just have no gaps between the parts."
    >
      <h2>Seam one: orient into left and right</h2>
      <p>
        While your fingers do the arrow, look for yellow-red and yellow-orange. The arrow is only three moves and
        always the same three, so with a little practice you can say where the two edges will land before you start it.
      </p>
      <p>
        No regrip is needed between them either. <Alg>M' U M'</Alg> followed by{' '}
        <Alg>U M2</Alg> is one five-move motion.
      </p>

      <h2>Seam two: left and right into the middle</h2>
      <p>
        The second part ends with <Alg>M2</Alg> or <Alg>U2 M'</Alg>. As those turn, watch the front: the edge that comes
        up and the centre behind it tell you which case of the middle slice is coming.
      </p>

      <h2>Seam zero: from the corners</h2>
      <p>
        The longest pause is usually before the ending even begins. Use the last three turns of your corner sequence to
        count bad edges. You will not get all of them at first. Knowing the centre on top is already half of it.
      </p>

      <h2>A practice plan</h2>
      <ol>
        <li>
          Trainer, <strong>Orient</strong>, until you average under one move more than the shortest.
        </li>
        <li>
          Trainer, <strong>Left and right</strong>, the same.
        </li>
        <li>
          Trainer, <strong>Middle slice</strong>, the same.
        </li>
        <li>
          Trainer, <strong>All three</strong>, slowly and without stopping. If you must stop, turn slower.
        </li>
        <li>
          Whole solves in the <Link to="/solve/timer">timer</Link>, and look at how long the last split takes.
        </li>
      </ol>

      <Callout title="A good target">
        <p>
          The three parts one after another average 13 moves. If your endings stay under 16 and flow without a stop, there
          is more to gain in the blocks.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function Eolr() {
  const maskOf = useLseMask('4b')
  const scramble = useMemo(() => parseAlg(demo.EOLR.scramble), [])
  return (
    <LessonPage
      path="/last-six-edges/eolr"
      lead="Orient the edges and place left and right in one go. This is the main advanced technique of the ending, and you already know the trick it rests on."
    >
      <h2>Two ways to do the same arrow</h2>
      <p>
        The arrow solves with <Alg>M' U M'</Alg> and just as well with <Alg>M' U' M'</Alg>. Both leave every edge good.
        But they send yellow-red and yellow-orange to different places. If one of them drops both to the bottom, the
        second part shrinks to a U turn and <Alg>M2</Alg>.
      </p>
      <AlgDemo {...demo.EOLR} maskOf={(moves) => maskOf(scramble, moves)} home="right" showMap={false} />
      <p>
        Here the usual way costs three moves to orient and five more to place. Choosing <Alg>U'</Alg> costs five for both.
      </p>

      <h2>What it is worth</h2>
      <p>
        Over a large sample of random positions, doing the two parts one after the other takes 9.7 moves. Doing the best
        combination takes 8.5. So about one move and one pause per solve.
      </p>

      <h2>How to start without memorising anything</h2>
      <ol>
        <li>
          Only use it when you have an <strong>arrow</strong>. That is one time in four once yellow or white is on top.
        </li>
        <li>Before starting, find yellow-red and yellow-orange.</li>
        <li>
          Follow them through <Alg>M' U M'</Alg> in your head, then through <Alg>M' U' M'</Alg>. Choose the one that
          leaves both at the bottom, or one at the bottom and one on its side.
        </li>
        <li>
          Later, add the cases that reach the arrow in two moves, such as <Alg>M2 U</Alg>.
        </li>
      </ol>
      <p>
        Complete lists for every arrangement exist, and people who average under ten seconds learn them. The{' '}
        <Link to="/last-six-edges/trainer">trainer</Link> has a "Both at once" drill that shows the best combined
        solutions for any position you give up on, so you can collect them one at a time.
      </p>

      <Callout tone="warn">
        <p>
          Learning this early. If your ending has pauses between the parts, removing them gains more than one move ever
          will.
        </p>
      </Callout>
    </LessonPage>
  )
}
