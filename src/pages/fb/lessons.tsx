import { Link } from 'react-router-dom'
import { LessonPage } from '../../app/Shell'
import { AlgDemo } from '../../components/AlgDemo'
import { Alg, Callout, Piece } from '../../components/Bits'
import { DepthChart, PieceExplorer, ShapeGallery, TurnExplorer } from '../../components/widgets'
import * as demo from '../../content/demos'

/* ------------------------------------------------------------------ */

export function TheBlock() {
  return (
    <LessonPage
      path="/first-block/the-block"
      lead="The First Block is five pieces gathered around the red centre. Before learning to build it, get to know the five pieces so well that you can spot them anywhere on a scrambled cube."
    >
      <PieceExplorer />

      <h2>Six parts, one of which never moves</h2>
      <p>
        Hold the cube with yellow on top, green in front and red on the left. The block is the bottom two rows of the
        left side, three cubies deep:
      </p>
      <ul>
        <li>
          the <strong>red centre</strong>, which stays on the left for the whole solve;
        </li>
        <li>
          three edges: <Piece id="DL" /> at the bottom, <Piece id="FL" /> at the front and <Piece id="BL" /> at the back;
        </li>
        <li>
          two corners: <Piece id="DLF" /> and <Piece id="DLB" />.
        </li>
      </ul>
      <p>
        There is a quick way to recognise them. <strong>The block is every red piece that has no yellow on it.</strong>{' '}
        Red with white, red with green, red with blue: yours. Red with yellow: belongs to the top, ignore it.
      </p>

      <h2>Think in pieces, not stickers</h2>
      <p>
        A sticker never moves alone. The white-red edge is one solid cubie with two coloured sides, and it is home only
        when both are right: red facing left and white facing down. The same cubie sitting in the right place with white
        facing left is not half solved. It is flipped, and it will have to come out and go back in.
      </p>
      <p>
        So when you search a scrambled cube, look for the colour combination. "Where is white-red-green?" has one
        answer. "Where is a red sticker?" has nine.
      </p>

      <h2>Only the red centre matters for now</h2>
      <p>
        The centres on the left and right are fixed to the core and stay put. The other four (white, yellow, green,
        blue) sit on the middle slice and travel with it whenever you turn <Alg>M</Alg> or <Alg>r</Alg>. During the
        blocks they are allowed to wander; they are put right at the very end of the solve. That is why the block is
        built around the red centre and nothing else, and why you should not use the white centre as a landmark for
        "bottom".
      </p>

      <h2>Why the cube is grey</h2>
      <p>
        Fifteen of the twenty movable pieces have nothing to do with this step, and on a real cube their colours are
        noise. Here they are grey, so the five that matter are the only colour you see. When you can find them at a
        glance, switch the trainer to show every colour and do it again with the noise turned on.
      </p>
      <p>
        The block lives on the left and the bottom, the faces you see least, so the cube is shown from the left and the
        hidden faces float behind and beneath it as loose stickers. Drag the cube to look around.
      </p>

      <Callout tone="tip">
        <p>
          Scramble a real cube and time how long it takes to point at all five pieces. Repeat until it takes under five
          seconds. Nothing else in this step works until that does.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function FreeMoves() {
  return (
    <LessonPage
      path="/first-block/free-moves"
      lead="Block building is mostly one question asked over and over: if I turn this layer, what comes with it? Here is the complete answer for the First Block."
    >
      <TurnExplorer />

      <h2>Four turns are always safe</h2>
      <p>
        <Alg>U</Alg>, <Alg>R</Alg>, <Alg>M</Alg> and <Alg>r</Alg> hold none of the block's pieces. Whatever you have
        built on the left survives any number of them. The top layer, the right layer and the middle slice are your
        workshop: pieces are brought together there, out of harm's way, and only then moved into the block.
      </p>

      <h2>Four turns take pieces with them</h2>
      <figure className="overflow-hidden rounded-xl border border-line bg-white">
        <table className="w-full border-collapse text-left text-[0.94rem]">
          <thead>
            <tr className="border-b border-line text-ink-3">
              <th className="px-4 py-2.5 font-medium">Turn</th>
              <th className="px-4 py-2.5 font-medium">Takes</th>
              <th className="px-4 py-2.5 font-medium">Leaves in place</th>
            </tr>
          </thead>
          <tbody className="[&_td]:px-4 [&_td]:py-2.5 [&_tr]:border-b [&_tr]:border-line [&_tr:last-child]:border-0">
            <tr>
              <td><Alg>F</Alg></td>
              <td>the front pair</td>
              <td>the back square</td>
            </tr>
            <tr>
              <td><Alg>B</Alg></td>
              <td>the back pair</td>
              <td>the front square</td>
            </tr>
            <tr>
              <td><Alg>D</Alg></td>
              <td>the bottom row: both corners and the bottom edge</td>
              <td>the two side edges</td>
            </tr>
            <tr>
              <td><Alg>L</Alg></td>
              <td>all five, turned around the red centre</td>
              <td>nothing, but the block stays whole</td>
            </tr>
          </tbody>
        </table>
      </figure>
      <p>
        Notice what each of them takes: never a random piece, always a group that stays joined. <Alg>F</Alg> lifts the
        front pair out as a pair. That fact is the whole secret of putting pieces in.
      </p>

      <Callout title="A turn that takes a pair out is the turn that puts it in">
        <p>
          Run <Alg>F</Alg> backwards. A made pair sitting on the front face, one <Alg>F'</Alg> away, is carried into
          the block in a single turn. So to solve the front pair you do not place a corner and then an edge. You join
          them somewhere safe, set the pair on the front face, and turn it in. The same goes for <Alg>B</Alg> and the
          back pair, and for <Alg>D</Alg> and the bottom row.
        </p>
      </Callout>

      <h2>Freedom shrinks as you build</h2>
      <p>On a fresh scramble nothing is built, so every turn is free. Each thing you finish takes turns away:</p>
      <ul>
        <li>
          <strong>Bottom edge placed:</strong> <Alg>L</Alg> and <Alg>D</Alg> now move it. <Alg>F</Alg> and <Alg>B</Alg>{' '}
          are still free.
        </li>
        <li>
          <strong>Back square finished:</strong> <Alg>B</Alg> joins the list. <Alg>F</Alg> is still free, which is
          exactly what the front pair needs.
        </li>
        <li>
          <strong>Block finished:</strong> only <Alg>U R M r</Alg> are left, and those are the turns the rest of the
          solve is made of.
        </li>
      </ul>
      <p>
        "Not free" does not mean forbidden. It means the turn has a price: whatever it carried away has to be brought
        back. Later lessons use that deliberately.
      </p>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function Shapes() {
  return (
    <LessonPage
      path="/first-block/shapes"
      lead="Nobody solves the block one piece at a time. You join pieces into small shapes and then move the shapes. There are only three to know."
    >
      <ShapeGallery />

      <h2>Pair, square, line</h2>
      <ul>
        <li>
          A <strong>pair</strong> is a corner with the side edge that sits on top of it: two pieces, one unit. The
          block has a front pair and a back pair.
        </li>
        <li>
          A <strong>square</strong> is a pair plus the bottom edge beside it, a flat 1x2x2. Square plus the other pair
          makes the block.
        </li>
        <li>
          The <strong>line</strong> is both corners with the bottom edge between them, a 1x1x3 along the bottom. Line
          plus the two side edges also makes the block.
        </li>
      </ul>

      <h2>Joined is not the same as home</h2>
      <p>
        A pair can be made anywhere on the cube: on top, standing on the right, lying along the bottom. It is{' '}
        <em>joined</em> as soon as the two pieces touch the way they do in the finished block, and it is <em>home</em>{' '}
        when it also sits in its place beside the red centre. The block diagram in this course shows the difference: an
        outlined sticker is joined, a filled one is home.
      </p>
      <p>
        You can check a pair by its seam. Where the corner meets the edge, the colours match on both visible sides: red
        runs into red, green into green. If one side matches and the other does not, the edge is flipped and it is not
        a pair.
      </p>

      <h2>Why shapes save moves</h2>
      <p>
        Five pieces placed one by one is five separate trips, and each trip has to avoid everything already placed. Two
        pieces joined in the workshop travel as one and are inserted with one turn. The usual plan is three trips:
        bottom edge, a square, the last pair. The best solutions often make two shapes with a single turn.
      </p>

      <h2>Three ways to put the block together</h2>
      <ol>
        <li>
          <strong>Square, then pair.</strong> The most common, and the one the next lesson teaches.
        </li>
        <li>
          <strong>Bottom edge and two pairs.</strong> Place the bottom edge, then drop a pair in on each side.
        </li>
        <li>
          <strong>Line, then two edges.</strong> Rarer, and worth it when both corners happen to sit beside the bottom
          edge.
        </li>
      </ol>
      <p>
        You do not choose one for life. The scramble chooses: whichever shape is already half made is the one to
        finish.
      </p>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function BeginnerRoute() {
  return (
    <LessonPage
      path="/first-block/beginner-route"
      lead="Bottom edge, then a square, then the last pair. This order always works, never needs a memorised sequence, and is the base that faster solving grows from."
    >
      <h2>Stage 1: the bottom edge</h2>
      <p>
        Find the white-red edge and take it to the bottom-left, red facing left and white facing down. Nothing is built
        yet, so any turn is allowed, and it never takes more than three moves. Most of the time it takes one or two.
      </p>
      <p>The trap is putting it in flipped. Two rules prevent that:</p>
      <ul>
        <li>
          If the last move is an <Alg>L</Alg> turn, the edge must already be on the left face with{' '}
          <strong>red facing left</strong>.
        </li>
        <li>
          If the last move is a <Alg>D</Alg> turn, the edge must already be in the bottom layer with{' '}
          <strong>white facing down</strong>.
        </li>
      </ul>
      <p>
        A turn never changes the sticker that faces along its own axis, so if the colour is right before the turn it is
        right after it. If neither is true, one move first (often <Alg>r</Alg>, <Alg>M</Alg>, <Alg>F</Alg> or{' '}
        <Alg>B</Alg>) gets the edge into a position where one of them is.
      </p>

      <h2>Stage 2: a square</h2>
      <p>
        Pick the pair that looks closer to being made, front or back. Join its corner and edge in the workshop (top
        layer, right layer, middle slice), set the pair on the front or back face, and turn it in beside the bottom
        edge.
      </p>

      <h2>Stage 3: the last pair</h2>
      <p>
        Do the same for the other side. One of <Alg>F</Alg> and <Alg>B</Alg> is still free, the one that belongs to the
        empty side, and that is the turn that carries the pair in.
      </p>

      <AlgDemo {...demo.ROUTE_BACK_FIRST} />

      <p>
        Read the notes again and notice how little is specific to this scramble. Every stage is the same three verbs:
        <strong> find</strong> the two pieces, <strong>join</strong> them where it is safe, <strong>turn</strong> the
        joined shape in.
      </p>

      <AlgDemo {...demo.ROUTE_FRONT_FIRST} />

      <Callout tone="warn" title="Right place, wrong way round">
        <p>
          In the second example the green-red edge started in its own place, flipped. It is tempting to leave a piece
          like that alone because it looks nearly done. It is not: it has to leave and come back. Treat a flipped or
          twisted piece in its place exactly like a piece that is far away.
        </p>
      </Callout>

      <AlgDemo {...demo.ROUTE_SHORT} />

      <h2>How good is this route?</h2>
      <p>
        If you found the shortest way through every stage, this route would average about 8 moves. The shortest
        possible block, with no stages at all, averages 6.8. So the route itself costs about a move and a half. What
        costs beginners is not the order of the stages but wandering inside them, and that goes away with practice.
        Expect 12 to 15 moves at first.
      </p>

      <Callout tone="tip" title="See this route on any scramble">
        <p>
          In the <Link to="/first-block/trainer">trainer</Link>, choose "Like real scrambles", try the block yourself,
          then open "Show solutions". Under "The step-by-step route" you will find this exact method applied to the
          scramble in front of you, both ways round, ready to play on the cube.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function JoiningPieces() {
  return (
    <LessonPage
      path="/first-block/joining-pieces"
      lead="Every stage of the block comes down to making a pair and turning it in. There are only a few ways to do each, and all of them can be understood by looking."
    >
      <h2>The front face is a wheel with three docks</h2>
      <p>
        The front pair's home is the left column of the front face. Turn the front face and that column visits three
        other places: the top row, the right column and the bottom row. A made pair waiting in any of them is one turn
        from home.
      </p>
      <figure className="overflow-hidden rounded-xl border border-line bg-white">
        <table className="w-full border-collapse text-left text-[0.94rem]">
          <thead>
            <tr className="border-b border-line text-ink-3">
              <th className="px-4 py-2.5 font-medium">Pair is waiting on the</th>
              <th className="px-4 py-2.5 font-medium">Red faces</th>
              <th className="px-4 py-2.5 font-medium">Front pair</th>
              <th className="px-4 py-2.5 font-medium">Back pair</th>
            </tr>
          </thead>
          <tbody className="[&_td]:px-4 [&_td]:py-2.5 [&_tr]:border-b [&_tr]:border-line [&_tr:last-child]:border-0">
            <tr>
              <td>top row</td>
              <td>up</td>
              <td><Alg>F'</Alg></td>
              <td><Alg>B</Alg></td>
            </tr>
            <tr>
              <td>right column</td>
              <td>right</td>
              <td><Alg>F2</Alg></td>
              <td><Alg>B2</Alg></td>
            </tr>
            <tr>
              <td>bottom row</td>
              <td>down</td>
              <td><Alg>F</Alg></td>
              <td><Alg>B'</Alg></td>
            </tr>
          </tbody>
        </table>
      </figure>
      <p>
        In every dock the pair lies flat against the face with its green (or blue) stickers showing on that face and
        its red stickers on the rim. If red is showing on the face instead, the pair is the wrong way up for this dock
        and needs a different approach.
      </p>

      <h2>When the pair is already made</h2>
      <p>Carry it to a dock with free turns, then turn it in.</p>
      <AlgDemo {...demo.PAIR_ON_TOP} />
      <AlgDemo {...demo.PAIR_ON_THE_RIGHT} />

      <h2>Making the pair</h2>
      <p>
        Park one piece in a dock, then bring its partner to it with a turn that does not move the first piece. Three
        situations cover nearly everything.
      </p>
      <h3>The edge is in the middle slice</h3>
      <p>
        Wait with the corner above the gap, red facing up. The middle slice passes right beside it, so <Alg>M</Alg>,{' '}
        <Alg>M'</Alg>, <Alg>M2</Alg> or the matching <Alg>r</Alg> turn delivers the edge.
      </p>
      <AlgDemo {...demo.EDGE_ROUND_THE_MIDDLE} />

      <h3>The corner is on the front face</h3>
      <p>
        While the front gap is empty, turning the front face costs nothing. Use it to lift the corner to an edge that
        is waiting on top.
      </p>
      <AlgDemo {...demo.CORNER_COMES_UP} />

      <h3>One piece is on the right, the other below</h3>
      <p>The right layer can swing a corner down to an edge lying on the bottom row.</p>
      <AlgDemo {...demo.PAIR_ON_THE_BOTTOM} />

      <h2>The back works the same way</h2>
      <AlgDemo {...demo.BACK_PAIR_MIRROR} />

      <h2>When the turn you need is not free</h2>
      <p>
        Sometimes the only sensible turn would carry away something you have built. Then pay the price on purpose:
        move the built part out of the way, do what you need, and move it back. Because the built part travels as one
        shape, nothing is lost.
      </p>
      <AlgDemo {...demo.SLOT_TO_PIECE} />
      <p>
        The pattern is always <em>out, act, back</em>, and the first and last turns are opposites. It is also how most
        memorised sequences work on the inside, so learning to see it here pays off for the rest of the method.
      </p>

      <Callout tone="tip">
        <p>
          Set the <Link to="/first-block/trainer">trainer</Link> to 2 or 3 moves from solved. Most of those cases are
          exactly the situations on this page. Say which one it is before you turn anything.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function Frameworks() {
  return (
    <LessonPage
      path="/first-block/frameworks"
      lead="Planning seven moves from nothing is hard. Planning three or four moves to a position you already know how to finish is not. That position is called a framework."
    >
      <p>
        This idea comes from the guide <em>Frameworks: a structured approach to blocks</em>, and it changes what you
        practise. Instead of planning all the way to a finished block, you plan to a halfway position that is one to
        four moves from done, and you know those positions so well that your hands finish them without thought.
      </p>

      <h2>You already know one</h2>
      <p>
        "Square and a made pair" is a framework. After the last lesson you can finish it from anywhere without
        planning. Frameworks simply extend that list.
      </p>
      <AlgDemo {...demo.FRAME_SQUARE_PAIR} />

      <h2>Why three or four moves is the right size</h2>
      <DepthChart />
      <p>
        Almost every scramble needs six, seven or eight moves. If the last three or four are automatic, the part you
        have to think about in inspection shrinks to three or four moves as well, which is a plan anyone can hold in
        their head.
      </p>

      <h2>Frameworks come in families</h2>
      <p>
        There are 1,942 positions exactly three moves from a finished block and 22,406 at four. Nobody memorises them.
        They fall into a few families that you learn to recognise by shape. In just over half of the three-move
        positions at least one pair is already made.
      </p>
      <AlgDemo {...demo.FRAME_TWO_PAIRS} />
      <AlgDemo {...demo.FRAME_ONE_SLICE} />
      <AlgDemo {...demo.FRAME_THREE_DROPS} />

      <h2>How to learn them</h2>
      <ol>
        <li>
          Open the <Link to="/first-block/trainer">trainer</Link> at <strong>3 moves from solved</strong>. Look, decide,
          then turn. The guide's benchmark is solving at least <strong>9 in 10</strong> in three moves, near
          instantly. Finding the pieces should take longer than solving them.
        </li>
        <li>
          Move to <strong>4 moves</strong> and aim for at least <strong>half</strong> solved in four.
        </li>
        <li>
          While you drill, name the family out loud: "square and pair", "two pairs", "edges in the slice". Solving a
          three-move case is only half the skill. The other half is spotting, on a full scramble, that one of these
          can be reached.
        </li>
        <li>
          Then stop drilling and use them. Past those benchmarks, more trainer time gives less than real solves do.
          Go back and forth between the two.
        </li>
      </ol>

      <h2>What to look for on a real scramble</h2>
      <ul>
        <li>
          <strong>Pairs that are already made</strong>, anywhere on the cube. A free pair is a third of the block.
        </li>
        <li>
          <strong>A corner and its edge one turn from joining</strong>: in the same layer but not touching, or facing
          each other across the middle slice.
        </li>
        <li>
          <strong>Corners beside the bottom edge</strong>, which point to the line.
        </li>
        <li>
          <strong>Both side edges in the middle slice</strong>, which often means one slice turn makes two pairs.
        </li>
      </ul>
      <p>
        Try two or three different frameworks on the same scramble and compare. You will also learn to drop one
        quickly when the pieces do not cooperate.
      </p>

      <Callout title="Why top solvers say they do not plan the first block">
        <p>
          They plan to a position they are sure they can finish, and start turning. The framework and its ending
          happen below conscious thought after thousands of solves. It is the same skill, practised until it
          disappears.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function Inspection() {
  return (
    <LessonPage
      path="/first-block/inspection"
      lead="In a timed solve you get fifteen seconds to look before you turn. The First Block is short enough to plan completely in that time, once you know what to look for and in what order."
    >
      <h2>A fixed order of looking</h2>
      <ol>
        <li>
          <strong>The bottom edge.</strong> Find white-red and decide how it gets home. One or two moves, rarely three.
        </li>
        <li>
          <strong>The two corners.</strong> White-red-green and white-red-blue. Corners are the awkward pieces, so the
          plan is usually built around wherever they are.
        </li>
        <li>
          <strong>The two side edges.</strong> Green-red and blue-red. Note which one is closer to its corner.
        </li>
        <li>
          <strong>Decide the shape.</strong> Is a pair already made? Is one a turn from joining? That is your square.
          If both corners sit by the bottom edge, think line.
        </li>
        <li>
          <strong>Trace.</strong> Run your first moves in your head and follow where the next two pieces end up.
        </li>
      </ol>

      <h2>Tracing without turning</h2>
      <p>
        Tracing is the hard part, and the earlier lessons already gave you the tool for it: you know what every turn
        takes with it. Follow one piece at a time. "The blue-red edge is at the bottom-back. My first two moves are{' '}
        <Alg>r D'</Alg>. Does <Alg>r</Alg> touch the bottom-back? Yes, the middle slice does. Where does it go?"
      </p>
      <p>
        At first you will only manage to trace one piece through two moves. That is enough to plan the bottom edge and
        the first pair, and it is where everyone starts.
      </p>

      <h2>Build the skill in layers</h2>
      <ol>
        <li>
          <strong>No time limit.</strong> Plan the bottom edge and the first pair before touching the cube, then solve
          the rest as you go.
        </li>
        <li>
          <strong>Plan the whole square</strong> before turning.
        </li>
        <li>
          <strong>Plan to a framework.</strong> Bottom edge and square is often already three moves from done.
        </li>
        <li>
          <strong>Add the clock.</strong> Only now bring in the fifteen seconds. Speed comes from recognising
          positions, not from hurrying.
        </li>
      </ol>

      <h2>Using the trainer for inspection</h2>
      <ul>
        <li>
          Turn <strong>Live feedback</strong> off. Decide your whole solution, then turn it without stopping. The
          result line tells you how it compared with the shortest.
        </li>
        <li>
          Use <strong>Whole cube</strong> scrambles with <strong>All colours</strong> once the grey version feels
          easy. Real cubes come with noise.
        </li>
        <li>
          Untick <strong>Show hidden faces</strong>. On a real cube you find the back and bottom pieces by turning the
          cube in your hands during inspection, and you have to remember what you saw.
        </li>
        <li>
          Copy the scramble onto a real cube (yellow on top, green in front) and solve the same block by hand.
        </li>
      </ul>

      <Callout title="Later: choosing between several blocks">
        <p>
          This course fixes red on the left and white on the bottom so that you always look for the same five pieces.
          Experienced solvers look at several possible blocks and take the easiest one. That is worth learning, but
          only after one block is automatic.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function Practice() {
  return (
    <LessonPage
      path="/first-block/practice"
      lead="A plan you can follow, with a clear test for when to move on at each stage."
    >
      <h2>Stage 1: know the pieces and the turns</h2>
      <p>
        Read <Link to="/first-block/the-block">Meet the block</Link>,{' '}
        <Link to="/first-block/free-moves">What each turn touches</Link> and{' '}
        <Link to="/first-block/shapes">Pairs, squares and the line</Link>.
      </p>
      <p>
        <strong>Move on when</strong> you can point at all five pieces on a scrambled real cube in under five seconds,
        and say from memory what <Alg>F</Alg>, <Alg>B</Alg>, <Alg>D</Alg> and <Alg>L</Alg> each take.
      </p>

      <h2>Stage 2: finish the block every time</h2>
      <p>
        Trainer on <strong>Like real scrambles</strong>, live feedback on, no time limit. Use the route: bottom edge,
        square, last pair. After each one, open the solutions and play the step-by-step route to compare.
      </p>
      <p>
        <strong>Move on when</strong> you finish ten in a row without help, in 15 moves or fewer.
      </p>

      <h2>Stage 3: the last three moves</h2>
      <p>
        Trainer on <strong>1</strong>, then <strong>2</strong>, then <strong>3 moves from solved</strong>. Decide before
        you turn. Name the situation.
      </p>
      <p>
        <strong>Move on when</strong> your record at level 3 shows 90% solved in the shortest possible way, and level 4
        shows 50%.
      </p>

      <h2>Stage 4: plan first, then turn</h2>
      <p>
        Back to <strong>Like real scrambles</strong>, live feedback <strong>off</strong>. Plan as far as you can, turn
        it, then compare with the shortest solutions. Look at one of them properly each time: what did it see that you
        did not?
      </p>
      <p>
        <strong>Move on when</strong> you average within two moves of the shortest solution.
      </p>

      <h2>Stage 5: make it real</h2>
      <p>
        Whole-cube scrambles, all colours, hidden faces off, fifteen seconds of inspection. Do half your practice on a
        real cube using the same scrambles.
      </p>
      <p>
        <strong>You are ready for the Second Block when</strong> you finish most blocks in ten moves or fewer without
        pausing to search for a piece.
      </p>

      <h2>A session that fits in twenty minutes</h2>
      <ol>
        <li>Five minutes at level 3, for speed of recognition.</li>
        <li>Ten minutes of real scrambles: plan, solve, compare.</li>
        <li>Five minutes on a real cube with the scrambles you found hardest.</li>
      </ol>

      <Callout tone="warn" title="Do not grind the trainer">
        <p>
          Past the stage 3 targets, more drilling returns very little. The skill of seeing a framework inside a full
          scramble only grows by solving full scrambles. Treat the two as a loop: drill a little, solve a lot, drill
          the kind of case that tripped you up.
        </p>
      </Callout>
    </LessonPage>
  )
}
