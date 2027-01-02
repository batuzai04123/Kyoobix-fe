import { Link } from 'react-router-dom'
import { NeedsAdvanced } from '../../app/ModeSwitch'
import { Lesson, Sub } from '../../app/StepPage'
import { AlgDemo } from '../../components/AlgDemo'
import { Alg, Callout, Piece } from '../../components/Bits'
import { CaseGallery } from '../../components/CaseGallery'
import { CubeStage } from '../../components/CubeStage'
import { PairRule } from '../../components/PairRule'
import { DepthChart } from '../../components/widgets'
import * as demo from '../../content/demosSb'
import { LAST_PAIRS, type PairId } from '../../content/lastPair'
import { FB_NAMES, LAST_PAIR_MASKS, SB_NAMES, STEP_MASKS, buildMask } from '../../cube/mask'

const NO_MOVES: readonly string[] = []
const DR_MASK = buildMask({ bright: ['DR'], dim: [...FB_NAMES, 'R'], rest: 'ignored' })
const PLUS_MASK = buildMask({ bright: [...FB_NAMES, 'DR'], dim: ['U', 'D', 'F', 'B', 'R'], rest: 'ignored' })
const FRONT_MASK = buildMask({ bright: ['FR', 'DRF'], dim: [...FB_NAMES, ...SB_NAMES], rest: 'ignored' })
const BACK_MASK = buildMask({ bright: ['BR', 'DRB'], dim: [...FB_NAMES, ...SB_NAMES], rest: 'ignored' })

/* ------------------------------------------------------------------ */

export function FourTurns() {
  return (
    <Lesson
      id="four-turns"
      lead="The Second Block is like the First Block, but on the right side. There is one new rule: you must not break the First Block. So you can use only four kinds of turn."
    >
      <figure className="overflow-hidden rounded-xl border border-line bg-white p-3">
        <CubeStage scramble="" moves={NO_MOVES} mask={STEP_MASKS.sb} home="right" label="Second Block pieces" className="h-[21rem]" />
      </figure>

      <Sub>The five pieces</Sub>
      <p>
        The block is every orange piece that has no yellow on it. The <strong>orange centre</strong> stays on the right.
        Around it are:
      </p>
      <ul>
        <li>
          three edges: <Piece id="DR" /> at the bottom, <Piece id="FR" /> at the front, <Piece id="BR" /> at the back;
        </li>
        <li>
          two corners: <Piece id="DRF" /> and <Piece id="DRB" />.
        </li>
      </ul>
      <p>
        The words "pair", "square" and "line" mean the same as before. The app now shows the cube from the right, because
        you are working on that side.
      </p>

      <Sub>The four turns you can use</Sub>
      <p>
        If you turn the left, front, back or bottom layer, the First Block moves. So you use only <Alg>U</Alg>,{' '}
        <Alg>R</Alg>, <Alg>M</Alg> and <Alg>r</Alg>. Remember that <Alg>r</Alg> turns the right layer and the middle slice
        together.
      </p>
      <figure className="overflow-hidden rounded-xl border border-line bg-white">
        <table className="w-full border-collapse text-left text-[0.94rem]">
          <thead>
            <tr className="border-b border-line text-ink-3">
              <th className="px-2.5 py-2.5 font-medium sm:px-4">Turn</th>
              <th className="px-2.5 py-2.5 font-medium sm:px-4">What it does to the Second Block</th>
            </tr>
          </thead>
          <tbody className="[&_td]:px-2.5 [&_td]:py-2.5 sm:[&_td]:px-4 [&_tr]:border-b [&_tr]:border-line [&_tr:last-child]:border-0">
            <tr>
              <td><Alg>U</Alg></td>
              <td>It does not move the block. It moves the pieces on top.</td>
            </tr>
            <tr>
              <td><Alg>M</Alg></td>
              <td>It does not move the block. It moves edges between the top and the bottom.</td>
            </tr>
            <tr>
              <td><Alg>R</Alg></td>
              <td>It turns the whole block around the orange centre. Use it to bring a slot to the top.</td>
            </tr>
            <tr>
              <td><Alg>r</Alg></td>
              <td>It does the same as R, and it also moves the edges in the middle slice.</td>
            </tr>
          </tbody>
        </table>
      </figure>
      <p>
        A <strong>slot</strong> is the place where a pair goes. The Second Block has a front-right slot and a back-right
        slot.
      </p>

      <Sub>Why fewer turns make this easier</Sub>
      <p>
        In the First Block you can use every turn, so there are many ways to solve a piece. Here you have only four turns,
        so you see the same situations in every solve. After one or two weeks you will know most of them. Your hands can
        also stay in the same position, and you do not need to turn the whole cube.
      </p>
      <p>
        But this block needs more moves. The shortest solution for a First Block has about seven moves on average. For a
        Second Block it is about ten.
      </p>
      <DepthChart block="sb" />

      <Callout tone="tip">
        <p>
          Build a First Block on a real cube. Then turn R, r, U and M in any order for ten seconds. Look at the left side:
          the First Block is still there. You do not need to check it while you solve.
        </p>
      </Callout>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function RorWide() {
  return (
    <Lesson
      id="r-or-wide"
      lead="R and r do the same thing to the block. The difference is that r also turns the middle slice. If you choose the right one, you often save a move when you make a pair."
    >
      <Sub>What the middle slice moves</Sub>
      <p>
        The middle slice has four edges: top-front, top-back, bottom-back and bottom-front. It has no corners. So a slice
        turn moves an edge while the corners stay still. This is how you can join an edge to a corner.
      </p>
      <ul>
        <li>
          <Alg>M'</Alg> turns the same way as <Alg>R</Alg>. The bottom-front edge goes to the top-front, and the top-front
          edge goes to the top-back.
        </li>
        <li>
          <Alg>M</Alg> turns the other way. The bottom-back edge goes to the top-back, and the top-back edge goes to the
          top-front.
        </li>
        <li>
          <Alg>r</Alg> is <Alg>R</Alg> and <Alg>M'</Alg> together. <Alg>r'</Alg> is <Alg>R'</Alg> and <Alg>M</Alg>{' '}
          together.
        </li>
      </ul>

      <Sub>Ask one question before every R</Sub>
      <p>
        You turn the right layer to open a slot or to close it. Before you turn, ask:{' '}
        <strong>do I want the edges in the middle slice to move too?</strong>
      </p>
      <ul>
        <li>The edge I need is on the bottom, and it must come up next to its corner. Use r.</li>
        <li>The edge I need is already in the correct spot. Use R.</li>
        <li>I do not need any edge in the middle slice. Use the one that is easier for your hands.</li>
      </ul>
      <CaseGallery
        title="The same pair, but a different first turn"
        cases={[demo.FRONT_PAIR_CASES[0], demo.FRONT_PAIR_CASES[4], demo.FRONT_PAIR_CASES[3], demo.FRONT_PAIR_CASES[2]]}
        mask={FRONT_MASK}
      />
      <p>
        Play the first two examples. In both of them, the corner is at the front-left. In the first one, the edge is
        already under the corner, so you use <Alg>R</Alg> and the edge does not move. In the second one, the edge is on the
        bottom, so you use <Alg>r</Alg> to bring it up. This saves one move.
      </p>

      <Sub>Do not look at the other centres</Sub>
      <p>
        <Alg>M</Alg> and <Alg>r</Alg> also move the yellow, green, white and blue centres. So you may see a white centre in
        front while you build the block. That is normal. Only the orange centre is important here, and it never leaves the
        right side. You will solve the other centres in the last step.
      </p>

      <Callout tone="warn">
        <p>
          Do not use the front or top centre to decide where a piece goes. In this step, "front" always means the side with
          the white-red-green corner of your First Block. The colour of the front centre can change.
        </p>
      </Callout>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function BottomEdge() {
  return (
    <Lesson
      id="bottom-edge"
      lead="The white-orange edge can be in 17 wrong positions. You never need more than five moves to solve it. One idea works for all of them, so you do not need to memorise them."
    >
      <Sub>The idea: orange faces right, then R2</Sub>
      <p>
        Bring the edge to the <strong>top-right, with orange facing right</strong>. Then <Alg>R2</Alg> puts it in place. How
        do you get it there? It depends on where orange faces now.
      </p>
      <ul>
        <li>
          <strong>On top, and orange faces a side.</strong> Turn <Alg>U</Alg> until the edge is on the right. It is ready.
        </li>
        <li>
          <strong>On top, and orange faces up.</strong> The edge is flipped. Use one slice turn to fix it. After that,
          orange faces a side.
        </li>
        <li>
          <strong>On the bottom, in the middle slice.</strong> Use a slice turn to bring it up. If orange faces down, use{' '}
          <Alg>M</Alg> or <Alg>M'</Alg>. If orange faces the front or the back, use <Alg>M2</Alg>.
        </li>
        <li>
          <strong>In a slot on the right.</strong> If orange faces right, one <Alg>R</Alg> or <Alg>R'</Alg> solves it. If
          not, bring it to the top. Then do the same as for "orange faces up".
        </li>
      </ul>

      <CaseGallery title="All 17 positions" cases={demo.BOTTOM_EDGE_CASES} mask={DR_MASK} />

      <Callout title="Why does one slice turn fix a flipped edge?">
        <p>
          When the edge is on top, <Alg>U</Alg> turns can never change orange from "up" to "side". A single <Alg>M</Alg> or{' '}
          <Alg>M'</Alg> can. You will use this same idea in the last step of Roux, so you are already practising for it.
        </p>
      </Callout>

      <Sub>You do not have to solve it immediately</Sub>
      <p>
        You can also leave the edge in the front-right or back-right slot, with orange facing right. From there it needs
        only one <Alg>R</Alg> or <Alg>R'</Alg>. If you put the matching pair on top of it, you have a square. The next
        lessons use this often.
      </p>

      <Callout tone="tip">
        <p>
          Hide the solutions with your hand and try all 17 positions. Press Play only to check your answer. When you can do
          all of them without stopping to think, go to the next lesson.
        </p>
      </Callout>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function PairsOnTop() {
  return (
    <Lesson
      id="pairs"
      lead="Every pair goes in with the same three steps: open the slot, move the pair above it, and close the slot. Only the position of the pair is different."
    >
      <Sub>Open, move, close</Sub>
      <p>
        <Alg>R</Alg> brings the front slot to the top. This opens it. <Alg>U</Alg> turns move the pair into the slot. Then{' '}
        <Alg>R'</Alg> brings the slot down again with the pair in it. For the back slot, use <Alg>R'</Alg> to open and{' '}
        <Alg>R</Alg> to close.
      </p>
      <p>
        Be careful: if only one piece of the pair is in the right layer when you open the slot, <Alg>R</Alg> separates the
        pair. To avoid this:
      </p>
      <ul>
        <li>
          <strong>Orange faces a side.</strong> First turn the pair to the front, back or left, so that it is not in the
          right layer. Then use <Alg>R</Alg>.
        </li>
        <li>
          <strong>Orange faces up.</strong> Turn the pair until it is next to its slot. Then use <Alg>r</Alg>. It moves the
          corner and the edge together.
        </li>
      </ul>

      <CaseGallery title="Front pair" cases={demo.FRONT_PAIR_CASES} mask={FRONT_MASK} />
      <CaseGallery title="Back pair" cases={demo.BACK_PAIR_CASES} mask={BACK_MASK} />

      <Sub>Sometimes you do not need to join the pair first</Sub>
      <p>
        In some of these cases the two pieces are not joined yet, but the solution still has only three moves. The turn that
        opens the slot also joins the pair. If you join the pair first and then put it in, you need four or five moves. So
        look for these two cases:
      </p>
      <ul>
        <li>The corner is at the front-left and its edge is under it, at the bottom-front. <Alg>r</Alg> joins them.</li>
        <li>The corner is at the front-right with orange up, and the edge is at the top-back. <Alg>R</Alg> joins them.</li>
      </ul>

      <Sub>When you see a different case</Sub>
      <p>
        One or two moves are often enough to change it into a case on this page. Turn the top layer until the corner is at
        the front-left or the front-right. Then find the edge and use a slice turn to move it. The last front pair has 209
        unsolved positions. 98 of them need six moves or fewer, and none needs more than nine.
      </p>
      <p>
        You can practise this in <Link to="/second-block/trainer">the trainer</Link>. Choose "Last pair, front" or "Last
        pair, back".
      </p>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function SbRoute() {
  return (
    <Lesson
      id="route"
      lead="First the bottom edge, then one pair, then the other pair. This order works every time, and it needs about 12 moves on average."
    >
      <Sub>The three steps</Sub>
      <ol>
        <li>
          <strong>The bottom edge.</strong> This usually needs two or three moves. All 17 positions are in{' '}
          <Link to="/second-block#bottom-edge">this lesson</Link>.
        </li>
        <li>
          <strong>The first pair.</strong> Choose the front or the back pair, whichever is easier to join. The other slot is
          still empty, so you can turn R freely. The bottom edge moves with R, but you can bring it back.
        </li>
        <li>
          <strong>The last pair.</strong> Now you have a square to protect. Every time you open the slot, close it again
          before you do something else.
        </li>
      </ol>

      <AlgDemo {...demo.SB_FRONT_FIRST} block="sb" />
      <AlgDemo {...demo.SB_BACK_FIRST} block="sb" />

      <Sub>How many moves does this need?</Sub>
      <p>
        We checked this with a computer on many positions. With these steps, the average is 11.7 moves, and the longest
        solution had 17. The shortest possible solutions have 10 moves on average. So this easy way costs less than two
        extra moves, and it is easier to plan ahead. Many fast solvers use it all the time.
      </p>

      <Callout tone="tip" title="Which pair should I solve first?">
        <p>
          Choose a pair with both pieces on top or in the middle slice, and with orange not facing down. If both pairs look
          equally easy, solve the back pair first. Then the pieces you still need are easier to see, because you work at the
          front.
        </p>
      </Callout>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function PairFirst() {
  return (
    <Lesson
      id="pair-first"
      lead="You do not always have to solve the bottom edge first. If a pair is almost ready, or the bottom edge is already in a slot on the right, you can start with the pair. This saves two or three moves."
    >
      <AlgDemo {...demo.SB_PAIR_FIRST} block="sb" />

      <Sub>Why is this solution short?</Sub>
      <p>
        The bottom edge was in the back-right slot, with orange facing right. If you solve it first, you use one move. Then
        you need another move to open the slot for the pair. In this solution, you put the pair on top of the edge, and one
        R puts all three pieces in place.
      </p>

      <Sub>When to start with a pair</Sub>
      <ul>
        <li>
          The white-orange edge is in a slot on the right, with orange facing right. Make the pair for that same slot.
        </li>
        <li>A pair is joined, or needs one turn to join, and solving the bottom edge would separate it.</li>
        <li>
          The turn that moves the bottom edge also joins a pair. This often happens with <Alg>r2</Alg> and <Alg>M2</Alg>.
        </li>
      </ul>
      <p>If you see none of these, solve the bottom edge first. In a timed solve, do not spend time looking for more.</p>

      <Callout title="Which way should I learn first?">
        <p>
          Learn to solve the bottom edge first. It uses a few more moves, but it is easier to follow. When you can do it
          without thinking, start to use "pair first" for the cases above.
        </p>
      </Callout>

      <p>
        In <Link to="/second-block/trainer">the trainer</Link>, open the solutions after each solve. Look at the first three
        moves of the shortest one. You will often see this idea.
      </p>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function StuckPieces() {
  return (
    <Lesson
      id="stuck-pieces"
      lead="Sometimes a piece is in the wrong slot, or it is in the correct slot but flipped or twisted. You have to take it out. You can often join the pair at the same time."
    >
      <Sub>Join the pair while you take the piece out</Sub>
      <p>
        To take a piece out, open the slot, turn the top layer, and close the slot. You can choose how to turn the top
        layer. So use that turn to put the other piece next to the one that comes out. When you close the slot, the pair is
        already joined.
      </p>
      <CaseGallery title="Stuck pieces" cases={demo.STUCK_CASES} mask={STEP_MASKS.sb} />
      <p>
        Both front cases need seven moves. Three moves take the piece out and join the pair, one move turns the top, and
        three moves put the pair in. If you do not join the pair on the way out, you need ten moves or more.
      </p>

      <Sub>A piece in the other slot</Sub>
      <p>
        While you solve the first pair, both slots are still open. So it is not a problem if a piece of the front pair is in
        the back slot. <Alg>R'</Alg> or <Alg>R2</Alg> brings it up, and the bottom edge moves with it. Look at both slots
        before you choose your first pair. <strong>First solve the pair whose pieces are in the way of the other
        pair.</strong>
      </p>

      <Callout tone="warn">
        <p>
          Before you put the first pair in, check the pieces of the other pair. Are they on top or in the middle slice? If one
          of them is still in the slot that you are going to fill, take it out while you put the first pair in. If you do not,
          you will need extra moves later.
        </p>
      </Callout>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function Lookahead() {
  return (
    <Lesson
      id="lookahead"
      lead="Looking ahead means finding your next pieces while your hands still turn the current ones. If you turn slowly but never stop, you are often faster than someone who turns fast and stops to search."
    >
      <Sub>Use the last three turns to look</Sub>
      <p>
        You need three turns to put a pair in, and you already know these turns. So you do not have to watch them. When you
        know how the pair goes in, start to look for the next two pieces.
      </p>

      <Sub>Where to look</Sub>
      <p>While you put a pair into the front slot:</p>
      <ul>
        <li>Pieces on the left side of the top move only when you turn U.</li>
        <li>Edges at the bottom of the middle slice do not move if you use R and not r.</li>
        <li>The pieces that were in the slot come to the top.</li>
      </ul>
      <p>
        Look at the bottom of the middle slice first, because edges are hard to see there. You can see the bottom-front edge,
        but not the bottom-back edge. So if a side edge is not on top, not in a slot and not at the bottom-front, it must be
        at the bottom-back.
      </p>

      <Sub>Three exercises</Sub>
      <ol>
        <li>
          In the trainer, choose <strong>Last pair, front</strong>. Look until you know the full solution. Then close your
          eyes and do it. Do ten in a row.
        </li>
        <li>
          In the trainer, choose <strong>Like real scrambles</strong>. Before you put the first pair in, say where the pieces
          of the other pair are.
        </li>
        <li>
          Use a real cube and turn at half your normal speed. Make one turn for each beat of a metronome, and do not stop. Go
          faster only when you can finish a whole block without stopping.
        </li>
      </ol>

      <Callout title="Slow and smooth can be fast">
        <p>
          Twelve moves at three turns per second, without stopping, take four seconds. Twelve moves at six turns per second,
          with two stops of one second each, also take four seconds. The first way is easier to improve.
        </p>
      </Callout>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function FromFirstBlock() {
  return (
    <Lesson
      id="from-first-block"
      lead="Many Roux solvers stop for a long time between the First Block and the Second Block. You can avoid this if you already know where the white-orange edge is when you finish the First Block."
    >
      <Sub>First: know where the bottom edge goes</Sub>
      <p>
        During inspection you plan the First Block. When this is easy for you, also follow one more piece: the white-orange
        edge. Only a few of your turns will move it. When the First Block is done, you already know where the edge is, and you
        can continue without stopping.
      </p>

      <Sub>Next: solve it together with the block</Sub>
      <p>
        Often there is a First Block solution that also solves this edge, or leaves it one turn away. We checked 300 random
        scrambles. The First Block alone needs 6.8 moves on average. The block and the edge together need 7.7. That is only
        about one more move. If you solve the edge later, it costs almost three.
      </p>
      <AlgDemo {...demo.FB_PLUS_EDGE} mask={PLUS_MASK} home="right" showMap={false} />

      <Sub>How to find these solutions</Sub>
      <ul>
        <li>
          <strong>Try r in place of R, or R in place of r.</strong> For the First Block, both often work. For the white-orange
          edge, the result is different.
        </li>
        <li>
          <strong>Add a safe turn.</strong> Between two parts of the First Block, you can often add <Alg>R</Alg>, <Alg>U</Alg>{' '}
          or <Alg>M</Alg> without changing the left side. One of these turns may help the edge.
        </li>
        <li>
          <strong>Try a First Block that is one move longer.</strong> If it also solves the edge, you save a move in total.
        </li>
      </ul>
      <p>
        You can practise this in the Advanced <Link to="/first-block/trainer">First Block trainer</Link>. Choose the goal "Block and
        next edge". It gives you full scrambles and shows the shortest solutions for both together.
      </p>

      <Callout tone="tip" title="When should I start with this?">
        <p>
          Start when you can plan most First Blocks before you turn and finish them in ten moves or fewer. Before that, the
          extra planning takes more time than it saves.
        </p>
      </Callout>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

const ruleMask = (stepsDone: number) => (stepsDone === 0 ? LAST_PAIR_MASKS.front : STEP_MASKS.cmll)

function RuleFigure({ pair }: { pair: PairId }) {
  return (
    <figure className="rounded-xl border border-line bg-white p-4">
      <figcaption className="mb-3 font-semibold">{LAST_PAIRS[pair].name}</figcaption>
      <PairRule pair={pair} />
    </figure>
  )
}

export function TwoCornerRule() {
  return (
    <Lesson
      id="two-corner-rule"
      lead="There is more than one way to put the last pair in. Look at two corners before you choose. Then the next step, CMLL, is always an O, L or Pi case. So you need 14 corner algorithms, not 42."
    >
      <Sub>Is this for you?</Sub>
      <p>
        Use this rule when you know the <Link to="/cmll/cases">O, L and Pi cases</Link>, but not all the others. Do you know only
        the nine algorithms of the two-look method? Then learn L and Pi first. Do you know all 42 cases? Then you do not need this
        rule.
      </p>

      <Sub>The front pair</Sub>
      <p>
        Finish the back square first. Join the front pair, and bring it to the front-left, with orange in front. Now look at the
        top corner at the front-right, and at the corner below it. <strong>Where is yellow on these two corners?</strong> Find your
        picture. It shows how to put the pair in.
      </p>
      <RuleFigure pair="front" />
      <p>
        The words below each picture say where yellow is: first on the top corner, then on the lower corner. {LAST_PAIRS.front.hidden}
      </p>

      <AlgDemo {...demo.TWO_CORNERS} block="sb" maskAt={ruleMask} showMap={false} />

      <Sub>The back pair</Sub>
      <p>
        Did you finish the front square first? Then the back pair is the last one. Join it, and bring it to the back-left, with blue
        on top. Now look at the two top corners at the front: first the left one, then the right one.
      </p>
      <RuleFigure pair="back" />
      <p>{LAST_PAIRS.back.hidden}</p>

      <Sub>When orange is on top</Sub>
      <p>
        A pair can also be joined at the right side, with orange on top. The pictures do not fit then. First turn the pair over, and
        then look at the two corners:
      </p>
      <ul>
        <li>
          front pair: <Alg>{LAST_PAIRS.front.over}</Alg>
        </li>
        <li>
          back pair: <Alg>{LAST_PAIRS.back.over}</Alg>
        </li>
      </ul>
      <p>This needs three more turns. So join the pair with orange on the side when you can choose.</p>

      <Sub>Why does it work?</Sub>
      <p>
        In every O, L and Pi case, the top corners fit together in the same way. Take two corners that are diagonal to each other.
        Either both have yellow on top, or they are twisted in opposite directions. In the other five groups, this is not true. Each
        of the three ways twists the corners differently, and the two corners tell you which way makes them fit.
      </p>

      <Sub>How many moves does it save?</Sub>
      <p>
        We tested it with a computer on 8,000 scrambles. You need 18 algorithms: 14 for the corners, and 4 new ways for the last
        pair. Somebody who knows the same 14, but uses two looks for the other cases, needs about four more moves in each solve.
        Somebody who knows all 42 cases needs about one move less than you.
      </p>
      <p>
        The computer always joins the pair first. People do not always do that, so you may save less. And looking at the two corners
        also takes time. So practise until you see the picture quickly.
      </p>

      <Sub>How to practise it</Sub>
      <NeedsAdvanced />
      <Callout tone="tip">
        <p>
          Practise in the <Link to="/cmll/trainer">Corner trainer</Link>. Choose the exercise "Two corners, last pair". Start with the
          front pair only, because it has just two new ways.
        </p>
      </Callout>

      <p>
        The idea to use the last pair for this comes from James Straughan. Read more on his page about{' '}
        <a href="https://sites.google.com/site/athefre/roux/cmll-prediction" target="_blank" rel="noreferrer">
          CMLL prediction
        </a>
        .
      </p>
    </Lesson>
  )
}
