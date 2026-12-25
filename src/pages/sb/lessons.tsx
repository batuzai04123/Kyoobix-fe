import { Link } from 'react-router-dom'
import { LessonPage } from '../../app/Shell'
import { AlgDemo } from '../../components/AlgDemo'
import { Alg, Callout, Piece } from '../../components/Bits'
import { CaseGallery } from '../../components/CaseGallery'
import { CubeStage } from '../../components/CubeStage'
import { DepthChart } from '../../components/widgets'
import * as demo from '../../content/demosSb'
import { FB_NAMES, SB_NAMES, STEP_MASKS, buildMask } from '../../cube/mask'

const NO_MOVES: readonly string[] = []
const DR_MASK = buildMask({ bright: ['DR'], dim: [...FB_NAMES, 'R'], rest: 'ignored' })
const PLUS_MASK = buildMask({ bright: [...FB_NAMES, 'DR'], dim: ['U', 'D', 'F', 'B', 'R'], rest: 'ignored' })
const FRONT_MASK = buildMask({ bright: ['FR', 'DRF'], dim: [...FB_NAMES, ...SB_NAMES], rest: 'ignored' })
const BACK_MASK = buildMask({ bright: ['BR', 'DRB'], dim: [...FB_NAMES, ...SB_NAMES], rest: 'ignored' })

/* ------------------------------------------------------------------ */

export function FourTurns() {
  return (
    <LessonPage
      path="/second-block/four-turns"
      lead="The Second Block is the First Block again in a mirror, with one new rule: do not disturb what is already built. That rule leaves you four kinds of turn, and that turns out to be good news."
    >
      <figure className="overflow-hidden rounded-xl border border-line bg-white p-3">
        <CubeStage scramble="" moves={NO_MOVES} mask={STEP_MASKS.sb} home="right" label="Second Block pieces" className="h-[21rem]" />
      </figure>

      <h2>The five pieces</h2>
      <p>
        Everything orange that has no yellow on it. The <strong>orange centre</strong> stays on the right, and around it
        sit:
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
        Pairs, squares and the bottom line mean exactly what they meant on the left. The cube is now shown from the
        right, because that is the side you are working on.
      </p>

      <h2>The four turns that are left</h2>
      <p>
        The First Block touches the left, front, back and bottom layers. Turn any of those and it comes apart. What
        remains is <Alg>U</Alg>, <Alg>R</Alg>, <Alg>M</Alg>, and <Alg>r</Alg>, which is R and the middle slice together.
      </p>
      <figure className="overflow-hidden rounded-xl border border-line bg-white">
        <table className="w-full border-collapse text-left text-[0.94rem]">
          <thead>
            <tr className="border-b border-line text-ink-3">
              <th className="px-4 py-2.5 font-medium">Turn</th>
              <th className="px-4 py-2.5 font-medium">What it does to the Second Block</th>
            </tr>
          </thead>
          <tbody className="[&_td]:px-4 [&_td]:py-2.5 [&_tr]:border-b [&_tr]:border-line [&_tr:last-child]:border-0">
            <tr>
              <td><Alg>U</Alg></td>
              <td>Nothing. Pieces on top move around freely above it.</td>
            </tr>
            <tr>
              <td><Alg>M</Alg></td>
              <td>Nothing. It carries edges between the top and the bottom of the middle slice.</td>
            </tr>
            <tr>
              <td><Alg>R</Alg></td>
              <td>Turns the whole block around the orange centre. Every slot opens to the top this way.</td>
            </tr>
            <tr>
              <td><Alg>r</Alg></td>
              <td>Does R and brings an edge up or down in the middle slice in the same movement.</td>
            </tr>
          </tbody>
        </table>
      </figure>

      <h2>Why fewer turns make it easier</h2>
      <p>
        With all turns allowed, a piece has many ways home and you have to choose. With four, there is usually one
        sensible way, and the same few situations return in every solve. After a week or two you will not be working
        them out any more. It also means both hands can stay where they are: no regrips, no rotations.
      </p>
      <p>
        The price is length. Solved perfectly, a First Block averages about seven moves and a Second Block about ten.
      </p>
      <DepthChart block="sb" />

      <Callout tone="tip">
        <p>
          Finish a First Block on a real cube, then turn R, r, U and M at random for ten seconds. Look at the left
          side: still perfect. Trust that, and stop checking it.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function RorWide() {
  return (
    <LessonPage
      path="/second-block/r-or-wide"
      lead="R and r do the same thing to the block. The only difference is whether the middle slice comes along. Choosing the right one saves a move almost every time a pair is made."
    >
      <h2>What the slice carries</h2>
      <p>
        The middle slice holds four edges: top front, top back, bottom back and bottom front. It holds no corners. So a
        slice turn moves an edge towards or away from a corner that stays still, and that is exactly how a pair gets
        made.
      </p>
      <ul>
        <li>
          <Alg>M'</Alg> goes the way <Alg>R</Alg> goes: bottom front rises to top front, top front goes to top back.
        </li>
        <li>
          <Alg>M</Alg> goes the other way: bottom back rises to top back, top back comes to top front.
        </li>
        <li>
          <Alg>r</Alg> is <Alg>R</Alg> and <Alg>M'</Alg> at once. <Alg>r'</Alg> is <Alg>R'</Alg> and <Alg>M</Alg> at
          once.
        </li>
      </ul>

      <h2>One question before every R</h2>
      <p>
        You turn R to open a slot or to close one. Before you do, ask: <strong>where do I want the slice edges?</strong>
      </p>
      <ul>
        <li>The edge I need is underneath and should come up beside its corner: use the wide turn.</li>
        <li>The edge I need is already where it should be: use the plain turn.</li>
        <li>I do not need anything in the slice: either works. Take whichever feels better.</li>
      </ul>
      <CaseGallery
        title="Same insert, different first turn"
        cases={[demo.FRONT_PAIR_CASES[0], demo.FRONT_PAIR_CASES[4], demo.FRONT_PAIR_CASES[3], demo.FRONT_PAIR_CASES[2]]}
        mask={FRONT_MASK}
      />
      <p>
        Play the first two. In both, the corner waits at the front-left. In the first the edge is already standing under
        it, so <Alg>R</Alg> leaves it alone. In the second the edge is one step lower, so <Alg>r</Alg> fetches it. One
        letter of difference, one move saved.
      </p>

      <h2>The centres do not matter here</h2>
      <p>
        <Alg>M</Alg> and <Alg>r</Alg> also carry the yellow, green, white and blue centres around, so the front may show
        a white centre half way through the block. Ignore it. The block is built around the orange centre, which none of
        the four turns can move. The other centres are put right in the last step.
      </p>

      <Callout tone="warn">
        <p>
          Judging where a piece belongs by the front or top centre. In this step "front" means the side the
          white-red-green corner of your First Block is on, whatever colour the front centre shows at the moment.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function BottomEdge() {
  return (
    <LessonPage
      path="/second-block/bottom-edge"
      lead="The white-orange edge can be in seventeen wrong places, and it never needs more than five moves. Learn one idea and you can solve all of them without memorising any."
    >
      <h2>The idea: orange on the outside, then R2</h2>
      <p>
        Bring the edge to the <strong>top right with orange facing right</strong>. From there <Alg>R2</Alg> puts it
        home. So the question is only how to get it there, and that depends on how it is turned.
      </p>
      <ul>
        <li>
          <strong>On top, orange facing outward.</strong> Ready. Turn <Alg>U</Alg> until it is on the right.
        </li>
        <li>
          <strong>On top, orange facing up.</strong> Tipped the wrong way. One slice turn tips it over an edge of the
          cube and orange faces outward again.
        </li>
        <li>
          <strong>Underneath.</strong> Bring it up with the slice. Orange facing down comes up right with one quarter
          turn; orange facing front or back needs a half turn.
        </li>
        <li>
          <strong>In a slot on the right.</strong> Orange facing right: a single <Alg>R</Alg> or <Alg>R'</Alg> is
          enough. Otherwise bring it to the top and treat it as "orange facing up".
        </li>
      </ul>

      <CaseGallery title="All seventeen places" cases={demo.BOTTOM_EDGE_CASES} mask={DR_MASK} />

      <Callout title="Why one slice turn fixes a flipped edge">
        <p>
          <Alg>U</Alg> and <Alg>R</Alg> never change whether orange is "outward" or "up" for an edge on top. Only a
          quarter turn of the slice does. That is the same fact the whole last step of Roux is built on, so you are
          already practising for the ending.
        </p>
      </Callout>

      <h2>It does not have to go home at once</h2>
      <p>
        The edge can also be parked in the front-right or back-right slot with orange facing right. There it is one R
        turn from home, and a pair set down on top of it makes a square standing up. Worked solves in the next lessons
        do this constantly.
      </p>

      <Callout tone="tip">
        <p>
          Cover the solutions, press Play only to check, and go through all seventeen. When none of them makes you
          think, this part is done.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function PairsOnTop() {
  return (
    <LessonPage
      path="/second-block/pairs"
      lead="Every pair goes in the same way: open the slot, bring the pair over it, close the slot. Three turns, and the only thing that changes is how the pair is lying."
    >
      <h2>Open, over, close</h2>
      <p>
        <Alg>R</Alg> lifts the front slot to the top. <Alg>U</Alg> slides the pair into the gap. <Alg>R'</Alg> takes
        everything back down, pair included. For the back slot it is the mirror image: <Alg>R'</Alg> opens and{' '}
        <Alg>R</Alg> closes.
      </p>
      <p>
        There is one thing to watch. While the slot opens, the pair must not be in the right layer, or R tears it apart.
        So:
      </p>
      <ul>
        <li>
          <strong>Orange facing sideways</strong> (the pair stands on a side face): turn it to the front, back or left
          first, clear of the right layer, then use plain <Alg>R</Alg>.
        </li>
        <li>
          <strong>Orange facing up</strong> (the pair lies flat): bring it next to its slot and use the wide{' '}
          <Alg>r</Alg>, which carries corner and edge together.
        </li>
      </ul>

      <CaseGallery title="Front pair" cases={demo.FRONT_PAIR_CASES} mask={FRONT_MASK} />
      <CaseGallery title="Back pair" cases={demo.BACK_PAIR_CASES} mask={BACK_MASK} />

      <h2>The best pairs are not pairs yet</h2>
      <p>
        Look at the cases where the pieces are not joined. They take three moves too, because the turn that opens the
        slot also joins them. A pair made first and inserted after costs four or five. So before you join two pieces,
        check whether opening the slot will do it for you:
      </p>
      <ul>
        <li>corner on top at the front-left, edge below it at the bottom front: <Alg>r</Alg> joins them;</li>
        <li>corner at the front-right with orange up, edge at the top back: <Alg>R</Alg> joins them.</li>
      </ul>

      <h2>When it is none of these</h2>
      <p>
        One or two moves make it one of these. Turn the top so the corner is at the front-left or lying at the
        front-right, then see where the edge is and bring it over with the slice. Of the 209 ways the last front pair
        can be wrong, 98 take six moves or fewer and none takes more than nine.
      </p>
      <p>
        <Link to="/second-block/trainer">The trainer</Link> has a drill for exactly this: choose "Last pair, front" or
        "Last pair, back".
      </p>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function SbRoute() {
  return (
    <LessonPage
      path="/second-block/route"
      lead="Bottom edge, one pair, the other pair. This order always works, never needs a clever idea, and averages about twelve moves."
    >
      <h2>The three stages</h2>
      <ol>
        <li>
          <strong>Bottom edge.</strong> Two or three moves, usually. See the seventeen places in the{' '}
          <Link to="/second-block/bottom-edge">lesson on it</Link>.
        </li>
        <li>
          <strong>First pair.</strong> Front or back, whichever is closer to joined. The other slot is still empty, so
          you have room: R turns cannot spoil anything yet except the bottom edge, which simply rides along.
        </li>
        <li>
          <strong>Last pair.</strong> Now a square has to survive. Every time you open the slot, close it again before
          doing anything else.
        </li>
      </ol>

      <AlgDemo {...demo.SB_FRONT_FIRST} block="sb" />
      <AlgDemo {...demo.SB_BACK_FIRST} block="sb" />

      <h2>What it costs</h2>
      <p>
        Checked by computer over a large sample of positions, this route takes 11.7 moves on average and 17 in the worst
        case found. The shortest possible solutions average 10. So the simple way costs less than two moves, and it is
        far easier to see ahead in. Many fast solvers never leave it.
      </p>

      <Callout tone="tip" title="Which pair first?">
        <p>
          Look for a corner and edge that are both on top or in the slice, with orange not facing down. If both pairs
          look the same, take the back one: once it is in, everything left to find is in front of you.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function PairFirst() {
  return (
    <LessonPage
      path="/second-block/pair-first"
      lead="The bottom edge does not have to come first. When a pair is nearly made, or the edge is already parked on the right, starting with the pair saves two or three moves."
    >
      <AlgDemo {...demo.SB_PAIR_FIRST} block="sb" />

      <h2>What made it short</h2>
      <p>
        The bottom edge was in the back-right slot with orange facing right. Solving it first would cost a turn, and
        opening the slot for the pair would cost another to undo it. Instead the pair is set down on top of it and one R
        brings all three home.
      </p>

      <h2>When to choose it</h2>
      <ul>
        <li>
          The white-orange edge is in a slot on the right with orange facing right. Make the pair for that same slot.
        </li>
        <li>A pair is already joined, or one turn from it, and solving the bottom edge would break it.</li>
        <li>
          Bringing the bottom edge over happens to make a pair. That is common with <Alg>r2</Alg> and <Alg>M2</Alg>,
          because a half turn moves two edges at once.
        </li>
      </ul>
      <p>If none of these is true, solve the bottom edge first. Do not search for something clever while the clock runs.</p>

      <Callout title="The opening you choose decides how far ahead you see">
        <p>
          Bottom edge first is a little longer but leaves a clean picture: two pairs, both on top or in the slice. Pair
          first is shorter but you have two things to track. Learn the first until it is automatic, then add the second
          for the cases that ask for it.
        </p>
      </Callout>

      <p>
        In <Link to="/second-block/trainer">the trainer</Link>, open the solutions after each solve and read what the
        first three moves of the shortest one do. You will see this pattern again and again.
      </p>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function StuckPieces() {
  return (
    <LessonPage
      path="/second-block/stuck-pieces"
      lead="Sometimes a piece is already in a slot, but the wrong one, or the right one turned the wrong way. It has to come out. The trick is to make the way out do some work."
    >
      <h2>Never take a piece out for nothing</h2>
      <p>
        Taking a piece out is an insert backwards: open, move the top, close. The top turn in the middle is free, so use
        it to set the other piece where it will meet the one coming out. Then the pair is made by the time the slot is
        closed.
      </p>
      <CaseGallery title="Stuck pieces" cases={demo.STUCK_CASES} mask={STEP_MASKS.sb} />
      <p>
        Both front cases are seven moves: three to come out joined, one to line up, three to go in. If you just took the
        piece out, then made the pair, then inserted it, it would be ten or more.
      </p>

      <h2>A piece in the other slot</h2>
      <p>
        During the first pair both slots are open, so a piece of the front pair sitting at the back is no problem:{' '}
        <Alg>R'</Alg> or <Alg>R2</Alg> brings it up, and the bottom edge rides along harmlessly. This is the best reason
        to look at the slots before choosing which pair to do first. <strong>Do the pair whose pieces are blocking the
        other one.</strong>
      </p>

      <Callout tone="warn">
        <p>
          Filling the second slot while its corner or edge is still buried in the first. Check before the first insert:
          are both pieces of the other pair on top or in the slice? If one of them is about to be locked in, take it out
          with the same insert.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function Lookahead() {
  return (
    <LessonPage
      path="/second-block/lookahead"
      lead="A Second Block done slowly without stopping beats one done quickly with three pauses. The pauses come from looking for a piece only after the last one is in."
    >
      <h2>Your hands finish what your eyes have left</h2>
      <p>
        An insert is three turns you no longer have to watch. Those three turns are your looking time. As soon as you
        know how the current pair goes in, stop looking at it and look for the next two pieces.
      </p>

      <h2>Where the next pieces will be</h2>
      <p>During an insert at the front you can say in advance what moves:</p>
      <ul>
        <li>A piece on the left half of the top only moves with the U turns.</li>
        <li>An edge at the bottom of the slice does not move at all if you use plain R turns.</li>
        <li>Whatever was in the slot comes to the top.</li>
      </ul>
      <p>
        So look first at the bottom of the slice, where an edge hides and where you see it last. You can only see the
        front-bottom edge directly. If a side edge is not on top, not in a slot and not at the bottom front, it is at
        the bottom back.
      </p>

      <h2>A drill in three steps</h2>
      <ol>
        <li>
          Trainer, <strong>Last pair, front</strong>. Look until you know the whole solution, close your eyes, and turn
          it. Ten in a row.
        </li>
        <li>
          Trainer, <strong>Like real scrambles</strong>. Before inserting the first pair, say where the pieces of the
          other pair are. Then insert.
        </li>
        <li>
          Real cube, at half your normal speed, with a metronome if you have one: one turn per beat, never missing a
          beat. Raise the tempo only when a whole block fits.
        </li>
      </ol>

      <Callout title="What good looks like">
        <p>
          Twelve moves without a pause at three turns a second is four seconds. The same twelve moves at six turns a
          second with two one-second pauses is also four seconds, and much harder to improve.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function FromFirstBlock() {
  return (
    <LessonPage
      path="/second-block/from-first-block"
      lead="The longest pause in most Roux solves is right here, between the two blocks. It closes when the First Block ends with something on the right already done or already seen."
    >
      <h2>Step one: know where the bottom edge goes</h2>
      <p>
        In inspection you plan the First Block. When that plan is steady, follow one extra piece through it: the
        white-orange edge. Only a few of your turns will touch it. When the block is finished you already know where it
        is, and you start turning without looking.
      </p>

      <h2>Step two: solve it with the block</h2>
      <p>
        Often there is a First Block solution that brings the edge home, or one turn from it, at little or no cost.
        Taking the shortest solution for the pair of them, block and edge together average 7.7 moves over 300 random
        scrambles. The block alone averages 6.8. One extra move, for a stage that costs almost three on its own.
      </p>
      <AlgDemo {...demo.FB_PLUS_EDGE} mask={PLUS_MASK} home="right" showMap={false} />

      <h2>How to find such solutions</h2>
      <ul>
        <li>
          <strong>Swap R for r, or the other way.</strong> For the First Block they are often the same. For the
          white-orange edge they are not.
        </li>
        <li>
          <strong>Add a turn where it is free.</strong> Between two steps of the First Block, <Alg>R</Alg>,{' '}
          <Alg>U</Alg> and <Alg>M</Alg> often change nothing on the left. One of them may bring the edge along.
        </li>
        <li>
          <strong>Try the second-best block.</strong> A block that is one move longer but leaves the edge done is one
          move shorter overall.
        </li>
      </ul>
      <p>
        The <Link to="/first-block/trainer">First Block trainer</Link> has this as a goal: choose "Block and next edge".
        It gives whole-cube scrambles and shows the shortest solutions for both together.
      </p>

      <Callout tone="tip" title="When to start">
        <p>
          When you finish most First Blocks in ten moves or fewer, planned before you turn. Until then the extra edge
          costs you more in planning than it gives back.
        </p>
      </Callout>
    </LessonPage>
  )
}
