import { Link } from 'react-router-dom'
import { NeedsAdvanced } from '../../app/ModeSwitch'
import { Lesson, Sub } from '../../app/StepPage'
import { AlgDemo } from '../../components/AlgDemo'
import { Alg, Callout, Piece } from '../../components/Bits'
import { DepthChart, PieceExplorer, ShapeGallery, TurnExplorer } from '../../components/widgets'
import * as demo from '../../content/demos'

/* ------------------------------------------------------------------ */

export function TheBlock() {
  return (
    <Lesson
      id="the-block"
      lead="The First Block has five pieces around the red centre. Before you build it, learn to find these five pieces quickly on a scrambled cube."
    >
      <PieceExplorer />

      <Sub>What is in the block</Sub>
      <p>
        Hold the cube with yellow on top, green in front and red on the left. The block is the bottom two rows of the
        left side. It has these parts:
      </p>
      <ul>
        <li>
          the <strong>red centre</strong>, which stays on the left during the whole solve;
        </li>
        <li>
          three edges: <Piece id="DL" /> at the bottom, <Piece id="FL" /> at the front and <Piece id="BL" /> at the back;
        </li>
        <li>
          two corners: <Piece id="DLF" /> and <Piece id="DLB" />.
        </li>
      </ul>
      <p>
        There is an easy way to remember them. <strong>The block is every red piece that has no yellow on it.</strong>{' '}
        If a red piece has yellow, it belongs to the top layer. You do not need it in this step.
      </p>

      <Sub>Look at pieces, not at single stickers</Sub>
      <p>
        A sticker never moves alone. The white-red edge is one piece with two colours. It is in place only when both
        colours are correct: red faces left and white faces down. If the piece is in the correct spot but white faces
        left, it is flipped. A flipped piece is not solved. You have to take it out and put it back the correct way.
      </p>
      <p>
        So when you look for a piece, look for all of its colours. There is only one white-red-green piece on the cube,
        but there are nine red stickers.
      </p>

      <Sub>Use only the red centre for now</Sub>
      <p>
        The left and right centres always stay in the same place. The other four centres (white, yellow, green and blue)
        are in the middle slice, so they move when you turn <Alg>M</Alg> or <Alg>r</Alg>. This is normal. You will fix
        them in the last step of the solve. Until then, do not use the white centre to decide which side is the bottom.
      </p>

      <Sub>Why most of the cube is grey</Sub>
      <p>
        The cube has 20 pieces that move, and you need only five of them in this step. The other 15 are grey so that you
        can see the five important ones easily. When you can find them fast, change the trainer to show all colours and
        practise again.
      </p>
      <p>
        The block is on the left and the bottom, and these sides are hard to see. So this app shows the cube from the
        left. It also shows the stickers of the hidden sides next to the cube. You can drag the cube to look around.
      </p>

      <Callout tone="tip">
        <p>
          Scramble a real cube and point to all five pieces. Measure your time. Practise until you need less than five
          seconds. Every other lesson in this step is easier when you can do this.
        </p>
      </Callout>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function FreeMoves() {
  return (
    <Lesson
      id="free-moves"
      lead="When you build the block, always ask one question: if I turn this layer, which pieces move? This lesson gives you the answer for every layer."
    >
      <TurnExplorer />

      <Sub>Four turns are always safe</Sub>
      <p>
        <Alg>U</Alg>, <Alg>R</Alg>, <Alg>M</Alg> and <Alg>r</Alg> do not move any piece of the block. You can use them as
        many times as you want, and the pieces on the left stay in place. So join your pieces in the top layer, the
        right layer or the middle slice. We call these three layers the <strong>free area</strong>. When the pieces are
        joined, move them into the block.
      </p>

      <Sub>Four turns move pieces of the block</Sub>
      <figure className="overflow-hidden rounded-xl border border-line bg-white">
        <table className="w-full border-collapse text-left text-[0.94rem]">
          <thead>
            <tr className="border-b border-line text-ink-3">
              <th className="px-2.5 py-2.5 font-medium sm:px-4">Turn</th>
              <th className="px-2.5 py-2.5 font-medium sm:px-4">Pieces it moves</th>
              <th className="px-2.5 py-2.5 font-medium sm:px-4">Pieces that stay</th>
            </tr>
          </thead>
          <tbody className="[&_td]:px-2.5 [&_td]:py-2.5 sm:[&_td]:px-4 [&_tr]:border-b [&_tr]:border-line [&_tr:last-child]:border-0">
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
              <td>all five, around the red centre</td>
              <td>none, but the five pieces stay joined</td>
            </tr>
          </tbody>
        </table>
      </figure>
      <p>
        These turns never separate the pieces they move. For example, <Alg>F</Alg> moves the front pair out of the block,
        and its two pieces stay joined.
      </p>

      <Callout title="The turn that takes a pair out can also put it in">
        <p>
          If <Alg>F</Alg> takes the front pair out, then <Alg>F'</Alg> puts it back. This is how you solve a pair. First,
          join the corner and the edge in the free area. Next, move the pair to the front face. Then turn the front
          face, and both pieces go in together. <Alg>B</Alg> works the same way for the back pair, and <Alg>D</Alg> for
          the bottom row.
        </p>
      </Callout>

      <Sub>You have fewer safe turns as you build</Sub>
      <p>At the start nothing is solved, so every turn is safe. Each part that you finish changes this:</p>
      <ul>
        <li>
          <strong>The bottom edge is in place:</strong> <Alg>L</Alg> and <Alg>D</Alg> now move it. <Alg>F</Alg> and{' '}
          <Alg>B</Alg> are still safe.
        </li>
        <li>
          <strong>The back square is finished:</strong> now <Alg>B</Alg> moves it too. <Alg>F</Alg> is still safe, and
          you need <Alg>F</Alg> for the front pair.
        </li>
        <li>
          <strong>The block is finished:</strong> only <Alg>U R M r</Alg> are safe. You will use only these turns for the
          Second Block.
        </li>
      </ul>
      <p>
        You can still use a turn that is not safe. But then you must bring back the pieces that it moved. A later lesson
        shows when this is useful.
      </p>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function Shapes() {
  return (
    <Lesson
      id="shapes"
      lead="You do not need to solve the block one piece at a time. It is easier to join pieces into small shapes and then move the shapes. There are three shapes to know."
    >
      <ShapeGallery />

      <Sub>Pair, square and line</Sub>
      <ul>
        <li>
          A <strong>pair</strong> is one corner and the side edge above it. The block has a front pair and a back pair.
        </li>
        <li>
          A <strong>square</strong> is a pair and the bottom edge next to it. Its size is 1x2x2. A square and the other
          pair make the block.
        </li>
        <li>
          A <strong>line</strong> is the two corners with the bottom edge between them. Its size is 1x1x3. A line and the
          two side edges also make the block.
        </li>
      </ul>

      <Sub>"Joined" and "in place" are different</Sub>
      <p>
        You can make a pair anywhere on the cube: on the top, on the right or on the bottom. The two pieces are{' '}
        <strong>joined</strong> when they touch each other in the same way as in the finished block. They are{' '}
        <strong>in place</strong> when they are also in the correct spot next to the red centre. The small block picture
        in this app shows this. A sticker with only an outline is joined. A filled sticker is in place.
      </p>
      <p>
        To check a pair, look at the line where the corner and the edge touch. The colours must be the same on both sides
        that you can see: red next to red, and green next to green. If only one side is the same, the edge is flipped,
        and it is not a pair.
      </p>

      <Sub>Why shapes save moves</Sub>
      <p>
        If you solve five pieces one by one, you must protect the solved pieces every time. When two pieces are joined,
        they move together, and one turn puts both in place. So most people solve the block in three parts: the bottom
        edge, a square and the last pair. The shortest solutions sometimes make two shapes with one turn.
      </p>

      <Sub>Three ways to build the block</Sub>
      <ol>
        <li>
          <strong>A square, then a pair.</strong> This is the most common way. The next lesson teaches it.
        </li>
        <li>
          <strong>The bottom edge, then two pairs.</strong> Put the bottom edge in place, then add one pair on each side.
        </li>
        <li>
          <strong>A line, then two edges.</strong> This is less common. Use it when both corners are already next to the
          bottom edge.
        </li>
      </ol>
      <p>
        You do not need to use the same way every time. Look at the scramble. If one shape is almost done, finish that
        one first.
      </p>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function BeginnerRoute() {
  return (
    <Lesson
      id="beginner-route"
      lead="First the bottom edge, then a square, then the last pair. This order works on every scramble, and you do not need to memorise any moves."
    >
      <Sub>Step 1: the bottom edge</Sub>
      <p>
        Find the white-red edge. Move it to the bottom-left, with red facing left and white facing down. Nothing is built
        yet, so you can use any turn. It never needs more than three moves, and most of the time it needs one or two.
      </p>
      <p>Be careful not to put it in flipped. Two rules help you:</p>
      <ul>
        <li>
          If your last move is an <Alg>L</Alg> turn, the edge must be on the left face with{' '}
          <strong>red facing left</strong> before you turn.
        </li>
        <li>
          If your last move is a <Alg>D</Alg> turn, the edge must be in the bottom layer with{' '}
          <strong>white facing down</strong> before you turn.
        </li>
      </ul>
      <p>
        Why does this work? When you turn the left face, a sticker that faces left still faces left after the turn. The
        bottom face works the same way. If the edge is not ready for <Alg>L</Alg> or <Alg>D</Alg>, do one other move
        first. Often this is <Alg>r</Alg>, <Alg>M</Alg>, <Alg>F</Alg> or <Alg>B</Alg>.
      </p>

      <Sub>Step 2: a square</Sub>
      <p>
        Look at the front pair and the back pair. Choose the one that is easier to make. Join its corner and edge in the
        free area (the top layer, the right layer or the middle slice). Then move the pair to the front or back face, and
        turn that face to put the pair next to the bottom edge.
      </p>

      <Sub>Step 3: the last pair</Sub>
      <p>
        Do the same for the other side. If the front pair is missing, <Alg>F</Alg> is still safe to use. If the back pair
        is missing, <Alg>B</Alg> is still safe. Use that turn to put the pair in.
      </p>

      <AlgDemo {...demo.ROUTE_BACK_FIRST} />

      <p>
        You can do the same three things on every scramble: <strong>find</strong> the two pieces,{' '}
        <strong>join</strong> them in the free area, and <strong>turn</strong> them into the block.
      </p>

      <AlgDemo {...demo.ROUTE_FRONT_FIRST} />

      <Callout tone="warn" title="The correct spot, but flipped">
        <p>
          In the second example, the green-red edge starts in its correct spot, but it is flipped. It looks almost
          solved, but it is not. You have to take it out and put it back. Do the same with a corner that is twisted in
          its correct spot.
        </p>
      </Callout>

      <AlgDemo {...demo.ROUTE_SHORT} />

      <Sub>How many moves does this need?</Sub>
      <p>
        If you do every step in the fewest moves, you need about 8 moves on average. The shortest possible solution for
        the whole block needs 6.8 on average. So this order costs you only about one extra move. At first you will
        probably use 12 to 15 moves, and that is normal. You will use fewer as you practise.
      </p>

      <Callout tone="tip" title="See these steps on any scramble">
        <p>
          Open the <Link to="/first-block/trainer">trainer</Link> and choose "Like real scrambles". Try the block
          yourself. Then press "Show me the solution". It explains every step for your scramble. The Advanced trainer also has
          "Show solutions". Look there under "The step-by-step way" to see these same steps.
        </p>
      </Callout>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function JoiningPieces() {
  return (
    <Lesson
      id="joining-pieces"
      lead="To build the block, you make a pair and then put it in. There are only a few ways to do this. This lesson shows each one."
    >
      <Sub>Three spots where one turn puts the pair in</Sub>
      <p>
        The front pair belongs in the left column of the front face. If the pair is in another part of the front face,
        one turn of that face can put it in place. There are three such spots: the top row, the right column and the
        bottom row.
      </p>
      <figure className="overflow-hidden rounded-xl border border-line bg-white">
        <table className="w-full border-collapse text-left text-[0.94rem]">
          <thead>
            <tr className="border-b border-line text-ink-3">
              <th className="px-2.5 py-2.5 font-medium sm:px-4">The pair is on the</th>
              <th className="px-2.5 py-2.5 font-medium sm:px-4">Red faces</th>
              <th className="px-2.5 py-2.5 font-medium sm:px-4">Front pair</th>
              <th className="px-2.5 py-2.5 font-medium sm:px-4">Back pair</th>
            </tr>
          </thead>
          <tbody className="[&_td]:px-2.5 [&_td]:py-2.5 sm:[&_td]:px-4 [&_tr]:border-b [&_tr]:border-line [&_tr:last-child]:border-0">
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
        For the front pair, the green stickers must be on the front face. For the back pair, the blue stickers must be on
        the back face. If you see red on that face instead, one turn will not solve the pair. You need to move it first.
      </p>

      <Sub>When the pair is already joined</Sub>
      <p>Use safe turns to move it to one of the three spots. Then turn it in.</p>
      <AlgDemo {...demo.PAIR_ON_TOP} />
      <AlgDemo {...demo.PAIR_ON_THE_RIGHT} />

      <Sub>How to join a pair</Sub>
      <p>
        Put one piece in one of the three spots. Then bring the other piece to it with a turn that does not move the
        first piece. Most of the time you will see one of these three situations.
      </p>
      <h4>The edge is in the middle slice</h4>
      <p>
        Put the corner above its slot (the empty place where the pair goes), with red facing up. The middle slice is
        right next to it. So <Alg>M</Alg>, <Alg>M'</Alg>, <Alg>M2</Alg> or an <Alg>r</Alg> turn can bring the edge to the
        corner.
      </p>
      <AlgDemo {...demo.EDGE_ROUND_THE_MIDDLE} />

      <h4>The corner is on the front face</h4>
      <p>
        While the front slot is empty, you can turn the front face safely. Use this turn to bring the corner up to an
        edge that is on the top.
      </p>
      <AlgDemo {...demo.CORNER_COMES_UP} />

      <h4>One piece is on the right and the other is on the bottom</h4>
      <p>Turn the right layer to bring the corner down, next to an edge on the bottom row.</p>
      <AlgDemo {...demo.PAIR_ON_THE_BOTTOM} />

      <Sub>The back pair works the same way</Sub>
      <AlgDemo {...demo.BACK_PAIR_MIRROR} />

      <Sub>When you need a turn that is not safe</Sub>
      <p>
        Sometimes the turn you need also moves a part that you already built. You can still use it. Move the built part
        away, do what you need, and then move the part back. Its pieces stay joined, so you do not lose your work.
      </p>
      <AlgDemo {...demo.SLOT_TO_PIECE} />
      <p>
        There are always three parts: <strong>move away, do the work, move back</strong>. The first and last turns are
        opposites, such as <Alg>D</Alg> and <Alg>D'</Alg>. Many algorithms in later steps work like this too.
      </p>

      <Callout tone="tip">
        <p>
          Set the <Link to="/first-block/trainer">trainer</Link> to 2 or 3 moves. Most of those positions are like the
          ones on this page. Before you turn, say which one you see.
        </p>
      </Callout>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function Frameworks() {
  return (
    <Lesson
      id="frameworks"
      lead="It is hard to plan all seven moves of a block. It is easier to plan three or four moves to a position that you already know how to finish. We call that position a framework."
    >
      <p>
        This idea comes from the guide <em>Frameworks: a structured approach to blocks</em>. A framework is one to four
        moves away from a finished block. You practise these positions until you can finish them without thinking. Then
        you only need to plan the moves that take you there.
      </p>

      <Sub>You already know one</Sub>
      <p>
        "A square and a joined pair" is a framework. After the last lesson, you know how to finish it. In this lesson you
        will learn a few more.
      </p>
      <AlgDemo {...demo.FRAME_SQUARE_PAIR} />

      <Sub>Why three or four moves?</Sub>
      <DepthChart />
      <p>
        Almost every scramble needs six, seven or eight moves. If you can do the last three or four without thinking, you
        only need to plan the first three or four. That is short enough to remember.
      </p>

      <Sub>Learn groups, not single positions</Sub>
      <p>
        There are 1,942 positions that need exactly three moves, and 22,406 that need four. You do not have to memorise
        them. Many of them look alike, so you can learn them in a few groups. In more than half of the three-move
        positions, at least one pair is already joined.
      </p>
      <AlgDemo {...demo.FRAME_TWO_PAIRS} />
      <AlgDemo {...demo.FRAME_ONE_SLICE} />
      <AlgDemo {...demo.FRAME_THREE_DROPS} />

      <Sub>Before you make the square, look at the last two pieces</Sub>
      <p>
        Many people make the square first, and only then look for the last two pieces. But the turn that makes the square
        can also move those two pieces. One extra turn before it can make the end much easier.
      </p>
      <p>When your square needs only one more turn, stop and ask three questions:</p>
      <ol>
        <li>
          <strong>Which turn makes the square?</strong>
        </li>
        <li>
          <strong>Which layers can I turn before that, without moving the pieces of the square?</strong> Often they are the
          right layer and the top layer.
        </li>
        <li>
          <strong>Can one of these layers move my last two pieces?</strong> If not, make the square right away. If yes,
          think about each turn, for example <Alg>R</Alg>, <Alg>R'</Alg> and <Alg>R2</Alg>. Where do the two pieces go?
          And where are they after you make the square?
        </li>
      </ol>
      <AlgDemo {...demo.PREPARE_BACK_PAIR} />
      <p>
        In this example, <Alg>D</Alg> alone also makes the square. But then you need four more moves:{' '}
        <Alg>R B2 U' B</Alg>. With <Alg>R'</Alg> first, you need only two more: <Alg>R B'</Alg>.
      </p>
      <Callout title="Does an extra turn always help?">
        <p>
          No. We tested all 420 positions where <Alg>D</Alg> makes the front square. In 64 of them (15%), one turn of the
          right or top layer before it makes the block shorter. In the other positions, it does not save moves. So look for
          it, but if you do not see it in a few seconds, make the square.
        </p>
      </Callout>

      <Sub>How to practise</Sub>
      <NeedsAdvanced />
      <ol>
        <li>
          Open the <Link to="/first-block/trainer">trainer</Link> and choose <strong>3</strong> moves. Look first, decide,
          and then turn. Your goal is to solve at least <strong>9 out of 10</strong> in three moves, almost without
          thinking.
        </li>
        <li>
          Then choose <strong>4</strong> moves. Your goal is to solve at least <strong>half</strong> of them in four
          moves.
        </li>
        <li>
          While you practise, say which group you see: "a square and a pair", "two pairs" or "edges in the middle slice".
          This helps you find the same positions in a full scramble.
        </li>
        <li>
          Choose <strong>Prepare the last pair</strong>. In every position there, one turn before the square makes the end
          shorter. Find that turn before you make the square.
        </li>
        <li>
          When you reach these goals, spend more time on full scrambles. Go back to the 3-move and 4-move levels when you
          need to.
        </li>
      </ol>

      <Sub>What to look for in a real scramble</Sub>
      <ul>
        <li>
          <strong>Pairs that are already joined</strong>, anywhere on the cube.
        </li>
        <li>
          <strong>A corner and its edge that need only one turn to join.</strong>
        </li>
        <li>
          <strong>Corners next to the bottom edge.</strong> They can help you make a line.
        </li>
        <li>
          <strong>Both side edges in the middle slice.</strong> Sometimes one slice turn makes two pairs.
        </li>
      </ul>
      <p>
        Try two or three different frameworks on the same scramble and compare them. If one is not working, stop and try
        another one.
      </p>

      <Callout title="Do fast solvers plan the whole block?">
        <p>
          Some very fast solvers say that they do not. They plan to a position that they know they can finish, and then
          they start. After thousands of solves, they can do the last moves without thinking.
        </p>
      </Callout>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function Inspection() {
  return (
    <Lesson
      id="inspection"
      lead="In a timed solve, you have 15 seconds to look at the cube before you start. This is called inspection. The First Block is short, so you can learn to plan all of it in this time."
    >
      <Sub>How to choose where to start</Sub>
      <ol>
        <li>
          <strong>Find the five pieces.</strong> Always look for them in the same order: the white-red edge, the two corners,
          and then the green-red and blue-red edges.
        </li>
        <li>
          <strong>Look at the four pairs that you can join first.</strong> They are the front pair, the back pair, the
          front-bottom pair (white-red edge and white-red-green corner) and the back-bottom pair (white-red edge and
          white-red-blue corner).
        </li>
        <li>
          <strong>Count the turns you need to join each pair.</strong> Some pairs may already be joined.
        </li>
        <li>
          <strong>Start with the pair that needs the fewest turns.</strong> If two pairs need the same number of turns, you
          can choose either one.
        </li>
        <li>
          <strong>Follow the other pieces.</strong> Where are they after your first turns? Then look for the next piece that
          is easy to join.
        </li>
      </ol>

      <Sub>How to count the turns for a pair</Sub>
      <p>
        Choose one piece of the pair and think of it as the piece that stays still. Find the spot next to it where the other
        piece must go. The red stickers of both pieces must face the same way.
      </p>
      <ul>
        <li>If one turn can bring the other piece to that spot, the pair needs 1 turn.</li>
        <li>
          If not, think of a turn that moves only one of the two pieces. If one more turn can join them after that, the pair
          needs 2 turns.
        </li>
        <li>If you still cannot join them, look at the next pair.</li>
      </ul>
      <p>
        You can check your answer in the <Link to="/first-block/trainer">trainer</Link>. Press{' '}
        <strong>Where do I start?</strong>, and it shows the number of turns for all four pairs.
      </p>

      <Callout title="Does this rule give the shortest solution?">
        <p>
          Not always, but it is close. We tested it on 400 random positions. When you start with the easiest pair, the whole
          block needs 7.3 moves on average. The shortest possible solution needs 6.8. If you choose a pair without counting,
          it is 7.7. If you solve the bottom edge first, it is about 8. These numbers are for solutions with no wasted moves,
          so do not worry if you need more at first.
        </p>
      </Callout>

      <Sub>How to follow a piece without turning</Sub>
      <p>
        This is the hardest part. But you already know which pieces each turn moves, and that is what you need. Follow
        one piece at a time. For example: "The blue-red edge is at the bottom-back. My first two moves are{' '}
        <Alg>r D'</Alg>. Does <Alg>r</Alg> move the bottom-back edge? Yes, because that edge is in the middle slice. Where
        does it go?"
      </p>
      <p>
        At first, you may only be able to follow one piece for two moves. That is normal, and it is enough to plan the
        bottom edge and the first pair.
      </p>

      <Sub>Learn it step by step</Sub>
      <ol>
        <li>
          <strong>Do not use a timer.</strong> Plan the bottom edge and the first pair before you turn. Then solve the
          rest.
        </li>
        <li>
          <strong>Plan the whole square</strong> before you turn.
        </li>
        <li>
          <strong>Plan until you reach a framework.</strong> After the bottom edge and a square, you often need only three
          more moves.
        </li>
        <li>
          <strong>Now use the 15 seconds.</strong> You get faster because you know the positions, not because you rush.
        </li>
      </ol>

      <Sub>How to find the next move</Sub>
      <p>
        When you turn a layer, all pieces in that layer move together. So to join two pieces, you need a turn that{' '}
        <strong>moves one of them while the other stays still</strong>. Ask yourself three questions:
      </p>
      <ol>
        <li>
          <strong>Which piece stays still?</strong> Usually this is the corner, or a piece that is already in place. Look
          at where its red sticker faces.
        </li>
        <li>
          <strong>Where must the other piece go?</strong> It must go next to the first piece, and its red sticker must
          face the same way.
        </li>
        <li>
          <strong>Which layer has the moving piece, but not the other one?</strong> Turn that layer.
        </li>
      </ol>
      <p>
        The third question helps you find <Alg>M</Alg> turns. The middle slice has four edge spots: top-front, top-back,
        bottom-front and bottom-back. It has no corners. So if your edge is in one of these four spots, try an{' '}
        <Alg>M</Alg> turn first. It moves the edge, and the corner stays still. If one turn is not enough, look for a turn
        that gets one of the pieces ready.
      </p>

      <Sub>Use the trainer to practise planning</Sub>
      <ul>
        <li>
          Press <strong>Help me plan</strong>. The trainer then asks you one question at a time: find the pieces, choose a
          pair, find the turns, and follow the other pieces. You can check every answer. At the end, the cube goes back to
          the scramble, and you make the turns from memory.
        </li>
        <li>
          If you cannot find a solution, press <strong>Show me the solution</strong> to see every step with an explanation.
        </li>
        <li>
          Do the same scramble on a real cube, with yellow on top and green in front. Then solve the block by hand.
        </li>
      </ul>
      <NeedsAdvanced />
      <ul>
        <li>
          For a small hint, press <strong>Where do I start?</strong> To understand one of the listed solutions, press{' '}
          <strong>Explain this solution</strong>.
        </li>
        <li>
          Turn off <strong>Show my progress</strong>. Plan your whole solution, and then turn without stopping. At the end
          you can compare your number of moves with the shortest solution.
        </li>
        <li>
          Set <strong>While you turn, show</strong> to <strong>Nothing</strong>. The five pieces turn grey when you make
          the first turn, so you must know your whole plan before you start. When your hands can solve the First Block
          from memory, your eyes are free to look for the Second Block. Start with level 3, and go up one level when
          you solve 8 of your last 10 cases.
        </li>
        <li>
          When the grey cube is easy for you, use <strong>Whole cube</strong> scrambles with <strong>All colours</strong>.
          This is closer to a real cube.
        </li>
        <li>
          Turn off <strong>Show hidden faces</strong>. With a real cube, you must turn it in your hands to see the back
          and the bottom, and remember what you saw.
        </li>
      </ul>

      <Callout title="Later: choose from more than one block">
        <p>
          In this course, the First Block is always red on the left and white on the bottom. So you always look for the
          same five pieces. Advanced solvers look at several blocks and choose the easiest one. Learn this later, when
          the red block is easy for you.
        </p>
      </Callout>
    </Lesson>
  )
}

/* ------------------------------------------------------------------ */

export function Practice() {
  return (
    <Lesson
      id="practice"
      lead="Follow these five stages. Each one has a clear goal, so you know when to go to the next stage."
    >
      <Sub>Stage 1: know the pieces and the turns</Sub>
      <p>
        Read <Link to="/first-block#the-block">Meet the block</Link>,{' '}
        <Link to="/first-block#free-moves">Which pieces each turn moves</Link> and{' '}
        <Link to="/first-block#shapes">Pairs, squares and lines</Link>.
      </p>
      <p>
        <strong>Go to stage 2 when</strong> you can point to all five pieces on a scrambled real cube in less than five
        seconds. You should also remember which pieces <Alg>F</Alg>, <Alg>B</Alg>, <Alg>D</Alg> and <Alg>L</Alg> move.
      </p>

      <Sub>Stage 2: finish the block every time</Sub>
      <p>
        In the <Link to="/first-block/trainer">trainer</Link>, choose <strong>Like real scrambles</strong>. Take as much time as
        you need. Solve the bottom edge, then a square, then the last pair. After each block, press <strong>Start over</strong>{' '}
        and then <strong>Show me the solution</strong>, and compare it with yours.
      </p>
      <p>
        <strong>Go to stage 3 when</strong> you can finish ten blocks in a row without help, each in 15 moves or fewer.
      </p>

      <Sub>Stage 3: the last three moves</Sub>
      <NeedsAdvanced />
      <p>
        In the trainer, choose <strong>1</strong> move, then <strong>2</strong>, then <strong>3</strong>. Decide what to do
        before you turn.
      </p>
      <p>
        <strong>Go to stage 4 when</strong> your record shows that you solve 90% of level 3 and 50% of level 4 in the
        fewest moves.
      </p>

      <Sub>Stage 4: plan first, then turn</Sub>
      <p>
        Choose <strong>Like real scrambles</strong> again, but turn <strong>Show my progress</strong> off. Plan as many
        moves as you can, then turn. After each block, study one of the shortest solutions. Which pieces does it join
        first? How is it different from yours?
      </p>
      <p>
        <strong>Go to stage 5 when</strong> your average is no more than two moves longer than the shortest solution.
      </p>

      <Sub>Stage 5: practise like a real solve</Sub>
      <p>
        Use whole-cube scrambles with all colours, and turn off the hidden faces. Give yourself 15 seconds to look. Do
        half of your practice on a real cube.
      </p>
      <p>
        <strong>Start the Second Block when</strong> you finish most blocks in ten moves or fewer, without stopping to look
        for a piece.
      </p>

      <Sub>A 20-minute practice session</Sub>
      <ol>
        <li>Five minutes at level 3. Try to see the answer quickly.</li>
        <li>Ten minutes with real scrambles. Plan, solve and compare.</li>
        <li>Five minutes on a real cube, with the scrambles that were hardest for you.</li>
      </ol>

      <Callout tone="warn" title="Do not use only the easy levels">
        <p>
          When you reach the goals of stage 3, more practice at levels 1 to 4 helps only a little. You learn to find
          these positions in a full scramble by solving full scrambles. So do most of your practice there, and go back to
          an easier level only for the positions that are hard for you.
        </p>
      </Callout>
    </Lesson>
  )
}
