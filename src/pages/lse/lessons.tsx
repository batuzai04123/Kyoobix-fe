import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { SHEET } from '../../app/curriculum'
import { LessonPage } from '../../app/Shell'
import { AlgDemo } from '../../components/AlgDemo'
import { BadEdgesMap } from '../../components/BadEdgesMap'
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
      lead="Now only six edges and four centres are left. You solve them with only two kinds of turn, M and U. You need to memorise very little."
    >
      <figure className="overflow-hidden rounded-xl border border-line bg-white p-3">
        <CubeStage scramble="" moves={NO_MOVES} mask={STEP_MASKS.lse} home="right" label="Last six edges" className="h-[21rem]" />
      </figure>

      <h2>What is not solved yet</h2>
      <ul>
        <li>The four edges of the top layer. Each one has a yellow side.</li>
        <li>The two edges at the bottom of the middle slice: white-green and white-blue.</li>
        <li>The four centres in the middle slice: yellow, green, white and blue.</li>
      </ul>
      <p>
        <Alg>M</Alg> and <Alg>U</Alg> move only these pieces and the finished top corners. The four corners always move
        together, so they stay solved. This means you cannot break anything in this step.
      </p>

      <h2>How many moves does it need?</h2>
      <p>
        There are 184,320 possible positions, and this app knows the shortest solution for each one. The average is 11 moves.
        If you solve it in the three parts below, the average is about 13. So the step-by-step way costs only about two extra
        moves.
      </p>

      <h2>The three parts</h2>
      <ol>
        <li>
          <strong>Fix the bad edges (also called 4a or EO).</strong> Turn all six edges the correct way. This needs about 6
          moves.
        </li>
        <li>
          <strong>Left and right edges (4b).</strong> Put the yellow-red and yellow-orange edges between their corners. This
          needs about 4 moves.
        </li>
        <li>
          <strong>The middle slice (4c).</strong> Solve the last four edges and the centres. This needs about 4 moves.
        </li>
      </ol>
      <AlgDemo {...demo.LSE_SOLVE} mask={STEP_MASKS.lse} home="right" showMap={false} />
      <p>You do not need to understand every move yet. Each part has its own lesson.</p>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function TurningM() {
  return (
    <LessonPage
      path="/last-six-edges/turning-m"
      lead="About half of the turns in the last step are middle slice turns. You also use them in the blocks. They feel strange at first, but they get easier after about a week of practice."
    >
      <h2>The direction of M</h2>
      <p>
        <Alg>M</Alg> turns the same way as <Alg>L</Alg>: the front moves down. <Alg>M'</Alg> turns the other way: the front
        moves up. You will use <Alg>M'</Alg> and <Alg>M2</Alg> more often than <Alg>M</Alg>, because they are easier for your
        fingers.
      </p>

      <h2>How to hold the cube</h2>
      <ul>
        <li>Put your thumbs on the front, on the left and right blocks. Keep them there to hold the cube still.</li>
        <li>Put your index fingers near the top layer, ready for U turns.</li>
        <li>
          Put your left ring finger behind the cube, on the bottom edge of the middle slice. Use this finger for{' '}
          <Alg>M'</Alg>. Pull the slice down and toward you, under the cube.
        </li>
      </ul>

      <h2>How to do M2</h2>
      <p>
        <Alg>M2</Alg> is two <Alg>M'</Alg> turns, one right after the other, with two different fingers. Use your ring finger
        first and then your middle finger. Practise until it feels like one movement.
      </p>

      <h2>Do not hold the cube too tightly</h2>
      <p>
        If you press the left and right sides together, the middle slice cannot turn well. If it gets stuck, hold the cube more
        gently. If it still gets stuck, the cube may be too tight, and you may need to loosen it.
      </p>

      <h2>Four exercises</h2>
      <ol>
        <li>
          Repeat <Alg>M2 U M2 U</Alg>. Try to turn at the same speed all the time.
        </li>
        <li>
          Repeat <Alg>M' U M' U</Alg>. After four times (16 turns), the cube is back to where you started.
        </li>
        <li>
          Repeat <Alg>M U2 M' U2</Alg>. After three times, the cube is back. You will often use these moves at the end of a
          solve.
        </li>
        <li>Do the same three exercises again, but turn U with your other hand.</li>
      </ol>

      <Callout tone="warn">
        <p>
          Do not turn M by twisting the left and right sides of the cube with your wrists. It works, but it is slow, and it is
          hard to change this habit later.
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
      lead="Every edge is either good or bad. When you can see quickly which edges are bad, the first part of this step is much easier."
    >
      <h2>The rule</h2>
      <p>
        Each of the six edges has one side that is <strong>yellow or white</strong>. First make sure that the yellow or white
        centre is on top. Then look at each edge:
      </p>
      <ul>
        <li>
          If its yellow or white side faces <strong>up or down</strong>, the edge is good.
        </li>
        <li>If its yellow or white side faces the front, back, left or right, the edge is bad.</li>
      </ul>
      <p>
        Yellow and white count the same here. For example, a white sticker on top next to a yellow centre is still good. The
        edge does not have to be in its correct place yet.
      </p>

      <h2>If the green or blue centre is on top</h2>
      <p>
        Do one <Alg>M</Alg> or <Alg>M'</Alg> first. Then you can use the rule. This happens in half of all solves. Fast solvers
        can avoid it. At the end of the Second Block, they choose <Alg>R</Alg> or <Alg>r</Alg> so that yellow or white comes to
        the top.
      </p>

      <h2>Which turns change an edge</h2>
      <p>
        <Alg>U</Alg> turns and <Alg>M2</Alg> never change good edges to bad edges, or bad edges to good edges. Only{' '}
        <Alg>M</Alg> and <Alg>M'</Alg> can do this, because they also move the centres. The number of bad edges is always even:
        0, 2, 4 or 6.
      </p>

      <h2>See it on the cube</h2>
      <p>
        In these examples, only the bad edges have colours. Press Play and see how they become good. When a green or blue centre
        is on top, no edge has colours, because the rule does not work at that moment.
      </p>
      <CaseGallery title="Only the bad edges have colours" cases={demo.BAD_EXAMPLES} maskOf={maskOf} />

      <h2>The edge that you cannot see</h2>
      <p>
        You can see the four top edges and the bottom-front edge. You cannot see the bottom-back edge, but you do not need to.
        The number of bad edges is always even. So count the five edges that you can see. If the number is odd, the hidden edge
        is bad.
      </p>

      <Callout tone="tip">
        <p>
          Open the <Link to="/last-six-edges/trainer">trainer</Link>, choose "Fix bad edges", and turn "Show bad edges" off.
          Count the bad edges, and then turn it on to check. Try to be correct 20 times in a row.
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
      lead="There is one shape that you can solve in only three moves. We call it the arrow. For every other case, first make an arrow, and then solve it."
    >
      <h2>The arrow</h2>
      <p>
        In an arrow, three edges on top are bad, and one edge on the bottom is bad. The three bad edges on top look like the
        point of an arrow. The good edge is at the opposite side. Turn the top until the{' '}
        <strong>arrow points to the bad edge on the bottom</strong>. You only need to look at the bottom-front edge. If it is
        bad, the arrow must point to the front. If it is good, the bad one is at the back, so the arrow must point to the back.
        Then do these moves:
      </p>
      <ul>
        <li>
          The arrow points to the back: <Alg>M U M'</Alg>
        </li>
        <li>
          The arrow points to the front: <Alg>M' U M'</Alg>
        </li>
      </ul>
      <p>
        You can also use <Alg>U'</Alg> in the middle. Remember this, because you will need it for an advanced lesson later.
      </p>

      <h2>Every case leads to the arrow</h2>
      <p>
        This map shows all the patterns. First make sure that yellow or white is on top. Then turn the top until your cube looks
        like one of the pictures, do the moves next to it, and follow the line. Before the next moves, turn the top again until
        your cube looks like a picture there.
      </p>
      <figure className="overflow-hidden rounded-xl border border-line bg-white px-3 py-5 sm:px-5">
        <BadEdgesMap />
        <figcaption className="mx-auto mt-5 max-w-[60ch] border-t border-line pt-3 text-[0.88rem] text-ink-2">
          The bad edges are pink. You do not need to check the edge at the bottom-back. The five edges that you can see are always
          enough to find your picture.
        </figcaption>
      </figure>
      <p>
        So you do not need to memorise eleven different solutions. Learn the arrow, and then learn the four ways to make one. The
        moves <Alg>M' U M'</Alg> are in the map three times, so start with them. You can also{' '}
        <Link to={SHEET.path}>print this map or save it as a picture</Link>.
      </p>

      <h2>See each case on the cube</h2>
      <p>These are the same patterns as in the map. On this cube, only the bad edges have colours. Choose one and press Play.</p>
      <CaseGallery title="Fix the bad edges" cases={demo.ORIENT_CASES} maskOf={maskOf} />

      <h2>How often you see each case</h2>
      <figure className="overflow-hidden rounded-xl border border-line bg-white">
        <table className="w-full border-collapse text-left text-[0.94rem]">
          <thead>
            <tr className="border-b border-line text-ink-3">
              <th className="px-4 py-2.5 font-medium">Bad edges</th>
              <th className="px-4 py-2.5 text-right font-medium">Chance</th>
              <th className="px-4 py-2.5 text-right font-medium">Moves</th>
            </tr>
          </thead>
          <tbody className="[&_td]:px-4 [&_td]:py-2 [&_tr]:border-b [&_tr]:border-line [&_tr:last-child]:border-0">
            {[
              ['3 on top, 1 on the bottom (the arrow)', '25%', '3 or 4'],
              ['1 on top, 1 on the bottom', '25%', '7 or 8'],
              ['2 on top, 2 on the bottom', '19%', '5 to 8'],
              ['2 on top, 0 on the bottom', '19%', '7 or 8'],
              ['4 on top, 0 on the bottom', '3%', '7'],
              ['0 on top, 2 on the bottom', '3%', '7'],
              ['4 on top, 2 on the bottom', '3%', '11'],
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
        These numbers are for positions with yellow or white on top. If green or blue is on top, you need one more slice turn at
        the start.
      </p>

      <Callout title="Why do we always use the arrow?">
        <p>
          <Alg>M</Alg> or <Alg>M'</Alg> changes four edges: top-front, top-back, bottom-front and bottom-back. In an arrow, one
          slice turn, a U turn and another slice turn are enough to make all of them good. No other shape needs so few moves.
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
      lead="All edges are good now. Next, put the yellow-red and yellow-orange edges between their corners. Bring both edges to the bottom, turn the top to the correct position, and bring both up together."
    >
      <h2>The plan</h2>
      <p>
        <Alg>M2</Alg> swaps the top-front edge with the bottom-front edge, and the top-back edge with the bottom-back edge. So if
        both of your edges are on the bottom, and each one is under the space between its own two corners, one <Alg>M2</Alg> puts
        both in place.
      </p>
      <ol>
        <li>
          <strong>Find the two edges</strong>, yellow-red and yellow-orange.
        </li>
        <li>
          <strong>Bring both to the bottom.</strong> Often one of them is already there.
        </li>
        <li>
          <strong>Turn the top.</strong> The two corners with red must be above the yellow-red edge.
        </li>
        <li>
          Do <Alg>M2</Alg>. Then turn the top so that red is on the left.
        </li>
      </ol>

      <CaseGallery title="Left and right edges" cases={demo.SIDE_CASES} maskOf={maskOf} />
      <p>
        These solutions stop when both edges are between their corners. You still need one U turn to bring them to the left and
        right. In a real solve, you do this turn together with the next part.
      </p>

      <h2>Keep all edges good</h2>
      <p>
        From now on, use <Alg>M</Alg> and <Alg>M'</Alg> turns in pairs, with a <Alg>U2</Alg> between them. For example:{' '}
        <Alg>M U2 M'</Alg>. The first slice turn makes four edges bad, and the second one makes them good again. If you use{' '}
        <Alg>U</Alg> or <Alg>U'</Alg> between them, you will have bad edges again.
      </p>

      <Callout tone="warn">
        <p>
          Do not use the left and right centres to place these edges. The top layer can be in any position now. Look at the{' '}
          <strong>corners</strong>. The yellow-red edge always goes between the two corners that have red.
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
      lead="Only four edges and the centres of the middle slice are left. There are only 96 positions. After you turn the top to the correct position, you need only slice turns and U2."
    >
      <h2>What to look at first</h2>
      <ol>
        <li>
          <strong>Turn the top until the left and right edges are in place.</strong> Red is on the left, and orange is on the
          right.
        </li>
        <li>
          <strong>Is yellow or white on top?</strong> Then look at the front. Does the top-front edge match the front centre?
          Does the bottom-front edge match it?
        </li>
      </ol>

      <CaseGallery title="The middle slice" cases={demo.LAST_FOUR_CASES} mask={STEP_MASKS.lse} />

      <h2>One idea solves most of them</h2>
      <p>
        <Alg>M U2 M' U2</Alg> moves three of the four edges in a circle. You can start with M or with M', and you can do the U2
        first or last. This changes the direction of the circle and which edges move. If three edges are wrong and one is
        correct, one circle solves it. Most other cases need two circles.
      </p>
      <p>
        If you do not know what to do, turn <Alg>M' U2</Alg> and look again. It costs you two moves at most, and often you will
        then see a case that you know.
      </p>

      <h2>Save a move at the end</h2>
      <p>
        Sometimes you do not need the last <Alg>U2</Alg>. You can do it at the start, or join it with the turn that puts the top
        in position. The <Link to="/last-six-edges/trainer">trainer</Link> shows all the shortest solutions, so you can find
        these there.
      </p>
      <p>
        Pictures of the cases for this part and for the left and right edges are on the last page of the{' '}
        <Link to={SHEET.path}>algorithm sheet</Link>.
      </p>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function Joining() {
  return (
    <LessonPage
      path="/last-six-edges/joining"
      lead="You know all three parts now. To get faster, do not try to turn faster. Try not to stop between the parts."
    >
      <h2>From the bad edges to the left and right edges</h2>
      <p>
        While you solve the arrow, look for the yellow-red and yellow-orange edges. The arrow always uses the same three moves. So
        with practice, you can know where these two edges will go before you start.
      </p>
      <p>
        You also do not need to change how you hold the cube. You can turn <Alg>M' U M'</Alg> and then <Alg>U M2</Alg> without
        stopping.
      </p>

      <h2>From the left and right edges to the middle slice</h2>
      <p>
        The second part often ends with <Alg>M2</Alg> or <Alg>U2 M'</Alg>. During these turns, watch the front. The top-front edge
        and the front centre help you see which case comes next.
      </p>

      <h2>From the corners to this step</h2>
      <p>
        Many people stop for the longest time before this step begins. During the last three turns of your corner algorithm, start
        to count the bad edges. At first you may only see which centre is on top, but this already helps.
      </p>

      <h2>A practice plan</h2>
      <ol>
        <li>
          In the trainer, practise <strong>Fix bad edges</strong> until your average is less than one move longer than the
          shortest solution.
        </li>
        <li>
          Do the same with <strong>Left and right</strong>.
        </li>
        <li>
          Do the same with <strong>Middle slice</strong>.
        </li>
        <li>
          Then practise <strong>All three</strong>. Turn slowly and do not stop. If you have to stop, turn more slowly.
        </li>
        <li>
          Do full solves with the <Link to="/solve/timer">timer</Link>, and check how long the last step takes.
        </li>
      </ol>

      <Callout title="A good goal">
        <p>
          The three parts together need 13 moves on average. If you usually need fewer than 16 and you do not stop, practise your
          blocks next. You can save more time there.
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
      lead="In this advanced lesson, you fix the bad edges and get the left and right edges ready at the same time. Cubers call this EOLR."
    >
      <h2>Two ways to solve the same arrow</h2>
      <p>
        You can solve the arrow with <Alg>M' U M'</Alg> or with <Alg>M' U' M'</Alg>. Both make all edges good. But they move the
        yellow-red and yellow-orange edges to different places. If one of them brings both edges to the bottom, the second part
        needs only a U turn and <Alg>M2</Alg>.
      </p>
      <AlgDemo {...demo.EOLR} maskOf={(moves) => maskOf(scramble, moves)} home="right" showMap={false} />
      <p>
        In this example, the normal way needs three moves for the bad edges and five more for the left and right edges. With{' '}
        <Alg>U'</Alg>, both parts together need only five moves.
      </p>

      <h2>How much does it help?</h2>
      <p>
        We compared many random positions. If you do the two parts one after the other, you need 9.7 moves on average. With the best
        combined solution, you need 8.5. So you save about one move, and you also have one less place to stop.
      </p>

      <h2>How to start without memorising</h2>
      <ol>
        <li>
          Use it only when you see an <strong>arrow</strong>. If yellow or white is on top, this happens in one of four solves.
        </li>
        <li>Before you start, find the yellow-red and yellow-orange edges.</li>
        <li>
          In your mind, follow them through <Alg>M' U M'</Alg> and then through <Alg>M' U' M'</Alg>. Choose the one that brings
          both edges to the bottom. It is also good if one edge is on the bottom and the other is on the left or right.
        </li>
        <li>
          Later, learn the cases that need two moves to make an arrow, such as <Alg>M2 U</Alg>.
        </li>
      </ol>
      <p>
        There are full lists of solutions for every case. Many people who solve the cube in less than ten seconds learn them. In the{' '}
        <Link to="/last-six-edges/trainer">trainer</Link>, choose "Both at once". It shows you the best solutions for any position,
        so you can learn them one by one.
      </p>

      <Callout tone="warn">
        <p>
          Do not learn this too early. If you still stop between the parts, work on that first. It will save you more time than one
          move.
        </p>
      </Callout>
    </LessonPage>
  )
}
