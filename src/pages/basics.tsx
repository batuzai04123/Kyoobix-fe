import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { METHODS_PAGE, SHEET, TUTORIAL } from '../app/curriculum'
import { LessonPage } from '../app/Shell'
import { Alg, Callout, Key } from '../components/Bits'
import { NotationPlayground, StepsCube } from '../components/widgets'
import { KEY_TO_MOVE } from '../lib/keys'

/* ------------------------------------------------------------------ */

export function WhatIsRoux() {
  return (
    <LessonPage
      path="/basics/what-is-roux"
      lead="Roux is a fast way to solve the Rubik’s Cube. You build two blocks, one on each side, and then finish the rest. After the first block, you do not need to turn the whole cube."
    >
      <p>
        Gilles Roux, a cuber from France, published this method in 2003. Many other methods, such as CFOP, solve the cube layer
        by layer, from the bottom to the top. Roux is different. First you build a 1x2x3 block on the left. Then you build the
        same kind of block on the right. After that, you solve the pieces on the top and in the middle.
      </p>

      <h2>The four steps</h2>
      <figure>
        <StepsCube />
      </figure>
      <ol>
        <li>
          <strong>First Block (FB).</strong> Build a 1x2x3 block on the left side. It has one centre, three edges and two
          corners. Nothing is solved yet, so you can use every turn. You do not need to memorise any moves.
        </li>
        <li>
          <strong>Second Block (SB).</strong> Build the same kind of block on the right side. To protect the First Block, use only
          these turns: <Alg>R</Alg>, <Alg>r</Alg>, <Alg>U</Alg> and <Alg>M</Alg>. You do not need to memorise any moves here
          either.
        </li>
        <li>
          <strong>CMLL.</strong> Solve the four top corners with an algorithm (moves that you memorise). There are 42 cases. But
          you can start with only nine algorithms and solve the corners in two steps.
        </li>
        <li>
          <strong>Last Six Edges (LSE).</strong> Solve the last six edges and four centres. Use only <Alg>M</Alg> and{' '}
          <Alg>U</Alg> turns. This step has three small parts, and you need to memorise very little.
        </li>
      </ol>

      <h2>How many moves is a full solve?</h2>
      <p>
        An experienced Roux solver uses about 48 moves: about 8 for the First Block, 15 for the Second Block, 11 for the corners
        and 14 for the last six edges. Beginners need more moves, mostly in the two blocks. So practise the blocks first.
      </p>
      <p>
        With Roux, you can hold the cube the same way for almost the whole solve. At the end, you do many quick <Alg>M</Alg> and{' '}
        <Alg>U</Alg> turns.
      </p>
      <p>
        Do you want to see a full solve now? The <Link to={TUTORIAL.path}>Roux method tutorial</Link> shows the whole method on one
        page, from the scramble to the last move.
      </p>

      <Callout title="Why the First Block is so important">
        <p>
          The First Block is the only step that you can plan completely before the timer starts. With a good plan, it needs about
          seven moves. Without a plan, it can need 15 or more, and you will not know where the next pieces are. If you learn this
          step well, your solves can get much faster.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function WhyRoux() {
  return (
    <LessonPage
      path="/basics/why-roux"
      lead="Roux needs fewer moves than most methods, and you memorise less. But you have to think more. Here is what people like about it."
    >
      <h2>Fewer moves</h2>
      <p>
        Roux needs about 48 moves for a solve. CFOP needs about 55 to 60. In Roux, most turns in the blocks help to solve a piece,
        so you waste few moves.
      </p>

      <h2>You do not turn the whole cube</h2>
      <p>
        After the First Block, you hold the cube the same way until it is solved. Turning the whole cube takes time, and it makes
        it harder to follow the pieces. In Roux you do not need it. The Second Block uses only <Alg>R r U M</Alg>, and the last
        step uses only <Alg>M U</Alg>.
      </p>

      <h2>Less to memorise</h2>
      <p>
        You solve both blocks and most of the last six edges by understanding them. You memorise algorithms only for the corners:
        nine at the start, and 42 for the full method. Full CFOP needs 78. All the algorithms for Roux fit on{' '}
        <Link to={SHEET.path}>five pages that you can print</Link>.
      </p>

      <h2>It is easier to find the next piece</h2>
      <p>
        When the First Block is done, the left side is finished. The other pieces can only be on the top, on the right or in the
        middle slice. So you have fewer places to look.
      </p>

      <h2>You can plan the whole first step</h2>
      <p>
        In a competition, you have 15 seconds to look at the cube before you start. The First Block needs only about seven moves,
        so with practice you can plan all of it in that time.
      </p>

      <h2>Good for solving with one hand</h2>
      <p>
        Many of the best one-handed solvers use Roux. It uses only a few kinds of turn, and you do not have to turn the whole cube.
        For middle slice turns, you can push the cube against the table.
      </p>

      <h2>You can always learn more</h2>
      <p>
        There is no fixed list of moves for the blocks. Two people can solve the same scramble in different ways, and you can find
        better solutions for years. If you like to solve puzzles, you will probably enjoy this.
      </p>

      <Callout tone="note" title="What is hard about Roux?">
        <p>
          The first few weeks are harder than with other methods. For the First Block, there is no list of cases to memorise. You
          have to learn to see the solution yourself. The lessons in step 1 help you do this. You can read more in{' '}
          <Link to="/basics/pros-and-cons">Good and bad points</Link>.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

const COMPARE: { topic: string; roux: ReactNode; cfop: ReactNode }[] = [
  {
    topic: 'Steps',
    roux: 'Left block, right block, top corners, last six edges.',
    cfop: 'Bottom cross, four corner-edge pairs (F2L), yellow on top (OLL), then the last pieces (PLL).',
  },
  { topic: 'Moves for one solve', roux: 'About 48.', cfop: 'About 55 to 60.' },
  {
    topic: 'Algorithms to memorise',
    roux: '42 for the corners. You can start with 9.',
    cfop: '78 for the last layer. You can start with about 16.',
  },
  {
    topic: 'Turning the whole cube',
    roux: 'Not needed after the First Block.',
    cfop: 'Usually one to three times during F2L.',
  },
  {
    topic: 'Turns you use most',
    roux: (
      <>
        <Alg>R r U M</Alg>. You use many middle slice turns at the end.
      </>
    ),
    cfop: (
      <>
        <Alg>R U L F D</Alg>. You use almost no slice turns.
      </>
    ),
  },
  {
    topic: 'Planning before you start',
    roux: 'You can plan the whole First Block, about 7 moves.',
    cfop: 'You can plan the whole cross, up to 8 moves, and often the first pair.',
  },
  {
    topic: 'Understand or memorise?',
    roux: 'You understand the blocks and most of the last step. You memorise only the corners.',
    cfop: 'You understand the cross and F2L. You memorise the whole last layer.',
  },
  {
    topic: 'The first weeks',
    roux: 'Harder. You must learn to build blocks without a list of cases, and M turns feel strange at first.',
    cfop: 'Easier. Every step has clear cases, and there are many more tutorials.',
  },
  {
    topic: 'Finding the next piece',
    roux: 'Gets easier during the solve. Pieces can only be on the top, on the right or in the middle.',
    cfop: 'Pieces can be in any unsolved slot, also at the back.',
  },
  {
    topic: 'Solving with one hand',
    roux: 'Very good.',
    cfop: 'Good.',
  },
  {
    topic: 'Bigger cubes',
    roux: 'Possible, but most people use a method like CFOP for bigger cubes.',
    cfop: 'Works well for 4x4 and bigger cubes.',
  },
  {
    topic: 'The fastest solvers',
    roux: 'Some of the fastest solvers in the world use Roux.',
    cfop: 'Most record holders and most cubers use CFOP.',
  },
]

export function RouxVsCfop() {
  return (
    <LessonPage
      path="/basics/roux-vs-cfop"
      lead="CFOP, also called the Fridrich method, is the most popular way to solve the Rubik’s Cube fast. So many people compare Roux with it. You can be very fast with both. They are only different."
    >
      <figure className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full border-collapse text-left text-[0.92rem] max-sm:block">
          <thead className="max-sm:hidden">
            <tr className="border-b border-line">
              <th className="w-[24%] px-4 py-3 font-medium text-ink-3"> </th>
              <th className="w-[38%] px-4 py-3 font-semibold">
                <span className="mr-2 inline-block size-3 rounded-[3px] bg-st-red align-[-1px]" />
                Roux
              </th>
              <th className="w-[38%] px-4 py-3 font-semibold">
                <span className="mr-2 inline-block size-3 rounded-[3px] bg-masked align-[-1px]" />
                CFOP
              </th>
            </tr>
          </thead>
          <tbody className="max-sm:block">
            {COMPARE.map((row) => (
              <tr key={row.topic} className="border-b border-line align-top last:border-0 max-sm:block max-sm:py-3">
                <th className="px-4 py-3 font-medium max-sm:block max-sm:py-0 max-sm:font-semibold">{row.topic}</th>
                <td className="px-4 py-3 text-ink-2 max-sm:block max-sm:py-0 max-sm:pt-1.5">
                  <span className="font-medium text-st-red sm:hidden">Roux: </span>
                  {row.roux}
                </td>
                <td className="px-4 py-3 text-ink-2 max-sm:block max-sm:py-0 max-sm:pt-1.5">
                  <span className="font-medium text-ink sm:hidden">CFOP: </span>
                  {row.cfop}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>

      <h2>What does this mean?</h2>
      <p>
        With Roux, you use fewer moves and memorise less. But the start is harder, and you need time to learn fast middle slice
        turns. With CFOP, you use more moves, but the turns are easy to do quickly, and you can learn the cases from a list.
      </p>
      <p>
        If you already use CFOP, some of your skills will help you. You know how to turn <Alg>R</Alg> and <Alg>U</Alg> quickly, and
        you know how to make pairs. You may also know some of the corner algorithms. But you have to change two habits: do not solve
        the whole bottom layer first, and do not turn the whole cube when a piece is at the back.
      </p>
      <p>
        Roux and CFOP are not the only methods. You can also{' '}
        <Link to={METHODS_PAGE.path}>compare them with ZZ, Petrus and the beginner method</Link>.
      </p>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function ProsCons() {
  return (
    <LessonPage
      path="/basics/pros-and-cons"
      lead="Every method has good points and bad points. These are the most important ones for Roux."
    >
      <h2>Good points</h2>
      <ul>
        <li>
          <strong>Few moves.</strong> A solve needs about 48 moves. This is one of the lowest numbers of all popular methods.
        </li>
        <li>
          <strong>No cube rotations.</strong> After the First Block, you hold the cube the same way until the end.
        </li>
        <li>
          <strong>Few algorithms.</strong> You can start with nine. The full method has 42.
        </li>
        <li>
          <strong>Pieces are easier to find.</strong> When the blocks are done, the other pieces have only a few places to be.
        </li>
        <li>
          <strong>You can plan the first step.</strong> With practice, you can plan the whole First Block in 15 seconds.
        </li>
        <li>
          <strong>A fast last step.</strong> The last six edges need only M and U turns.
        </li>
        <li>
          <strong>Very good for solving with one hand.</strong>
        </li>
        <li>
          <strong>You can always improve.</strong> You can learn to build shorter blocks for many years.
        </li>
      </ul>

      <h2>Bad points</h2>
      <ul>
        <li>
          <strong>The start is hard.</strong> There is no fixed list of moves for the First Block. You must learn to see the
          solution, and your first solves will be slow.
        </li>
        <li>
          <strong>Middle slice turns.</strong> It is harder to do <Alg>M</Alg> turns quickly than normal turns. If a turn is not
          complete, the cube gets stuck. You also need a cube that turns easily.
        </li>
        <li>
          <strong>You have to think during the solve.</strong> You memorise less, so you lose more time when you do not
          concentrate.
        </li>
        <li>
          <strong>Hidden pieces.</strong> You build the First Block on the left and the bottom. These sides are hard to see, so you
          must learn to follow pieces that you cannot see.
        </li>
        <li>
          <strong>Less help.</strong> Fewer people use Roux, so there are fewer tutorials and fewer people to ask.
        </li>
        <li>
          <strong>Less useful for bigger cubes.</strong> CFOP skills help you more with bigger cubes.
        </li>
      </ul>

      <Callout tone="tip" title="How this app helps you">
        <p>
          In the First Block trainer, the pieces that you do not need are grey. You can see the hidden sides of the cube, and after
          every turn you see how many moves are left. In step 4, there is a lesson about how to turn the middle slice well.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

const TERMS: { group: string; items: [string, ReactNode][] }[] = [
  {
    group: 'The steps',
    items: [
      ['FB', 'First Block. The 1x2x3 block on the left.'],
      ['SB', 'Second Block. The 1x2x3 block on the right.'],
      ['F2B', 'First Two Blocks. Steps 1 and 2 together.'],
      ['CMLL', 'Corners of the last layer, when the M slice can change. This step solves the four top corners.'],
      ['LSE or L6E', 'Last Six Edges. This is the last step.'],
      ['EO', 'Edge Orientation. The first part of LSE (also called 4a). You make all six edges good.'],
      ['UL/UR', 'The second part of LSE (4b). You solve the top-left and top-right edges.'],
      ['4c', 'The third part of LSE. You solve the last four edges in the middle slice.'],
      ['EOLR', 'An advanced way to do LSE. You do EO and get UL/UR ready at the same time.'],
      ['2-look CMLL', 'You solve the corners in two steps: first twist them, then put them in place. It needs nine algorithms.'],
    ],
  },
  {
    group: 'Parts of a block',
    items: [
      ['Pair', 'A corner and an edge that are joined in the correct way.'],
      ['Joined', 'Two pieces touch each other in the same way as in the finished block.'],
      ['In place', 'A piece is in its correct spot, and it is turned the correct way.'],
      ['Square', 'A pair and the bottom edge. Its size is 1x2x2. FS means first square, and SS means second square.'],
      ['Line', 'Two corners with the bottom edge between them. Its size is 1x1x3.'],
      ['DL edge, DR edge', 'The bottom edge of the First Block (down-left) and of the Second Block (down-right).'],
      ['Last pair', 'The pair that finishes a block. For the First Block, some people write FBLP.'],
      ['Slot', 'The place where a pair goes.'],
      ['FB+DR, FB+SS', 'The First Block together with one or more pieces of the Second Block.'],
      ['Framework', 'A position that is a few moves from a finished block, and that you can finish without thinking.'],
    ],
  },
  {
    group: 'Names of pieces and places',
    items: [
      ['U D L R F B', 'The six faces: Up, Down, Left, Right, Front, Back.'],
      ['Two letters', 'An edge. The letters are the two faces that it touches. UF is the edge between the top and the front.'],
      ['Three letters', 'A corner. DLF is the corner at the bottom, left and front.'],
      ['M slice (middle slice)', 'The layer between left and right. It has four edges and four centres.'],
      ['Good and bad edges', 'A good edge is turned the correct way for the last step. A bad edge is not. Also called oriented and misoriented.'],
      ['Flipped, twisted', 'An edge that is turned the wrong way is flipped. A corner that is turned the wrong way is twisted.'],
    ],
  },
  {
    group: 'Counting and speed',
    items: [
      ['STM', 'Slice Turn Metric. A way to count moves. Every turn is one move, also M and r. Most Roux solvers use this.'],
      ['HTM', 'Half Turn Metric. Almost the same as STM, but a slice turn counts as two moves.'],
      ['TPS', 'Turns per second.'],
      ['Alg (algorithm)', 'A list of moves that you memorise.'],
      ['Case', 'One situation that you can see in a step. Each case has its own solution.'],
      ['AUF', 'Adjust U Face. A turn of the top layer before or after an algorithm, to bring it to the correct position.'],
    ],
  },
  {
    group: 'Other words that cubers use',
    items: [
      ['CFOP, or Fridrich method', 'The most popular way to solve the cube fast. Its steps are the cross, F2L, OLL and PLL.'],
      ['Inspection', 'The 15 seconds to look at the cube before a timed solve.'],
      ['Lookahead', 'Finding your next pieces while you still turn the current ones.'],
      ['Block building', 'Solving the cube by joining pieces into pairs and blocks.'],
      ['Intuitive', 'You solve it by understanding, not with memorised moves.'],
      ['Recognition', 'Seeing which case you have.'],
      ['Cancellation', 'The last turn of one step and the first turn of the next step become one turn, or disappear.'],
      ['Influencing', 'Choosing one of two equally good solutions because it makes the next step easier.'],
      ['Regrip', 'Changing how you hold the cube. This takes time, so try to avoid it.'],
      ['Finger trick', 'Turning a layer with one finger, not with your whole hand.'],
      ['Colour neutral (CN)', 'You can start with any colour. "x2 y neutral" means that you can start with white or yellow on the bottom, and with any side.'],
      ['OH', 'One-handed. Solving with one hand.'],
      ['Reconstruction', 'A list of all the moves of a real solve.'],
    ],
  },
]

export function Terms() {
  return (
    <LessonPage
      path="/basics/terms"
      lead="Roux videos and articles use many short names. This page explains the common ones."
    >
      {TERMS.map((g) => (
        <section key={g.group}>
          <h2>{g.group}</h2>
          <dl className="mt-4 overflow-hidden rounded-xl border border-line bg-white">
            {g.items.map(([term, meaning]) => (
              <div key={term} className="grid gap-x-4 border-b border-line px-4 py-2.5 last:border-0 sm:grid-cols-[11rem_1fr]">
                <dt className="font-semibold">{term}</dt>
                <dd className="text-[0.95rem] text-ink-2">{meaning}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

const KEY_ROWS: [string, string][] = Object.entries(
  Object.entries(KEY_TO_MOVE).reduce<Record<string, string[]>>((acc, [key, move]) => {
    ;(acc[move] ??= []).push(key.toUpperCase())
    return acc
  }, {}),
).map(([move, keys]) => [move, keys.join(' ')])

export function Notation() {
  return (
    <LessonPage
      path="/basics/notation"
      lead="Cubers write moves with letters. Each letter is one turn. Read the rules below and try them on this cube."
    >
      <h2>Face turns</h2>
      <p>
        A capital letter means: turn that layer a quarter turn clockwise. The letters are <Alg>R</Alg> for right, <Alg>L</Alg> for
        left, <Alg>U</Alg> for up (the top), <Alg>D</Alg> for down (the bottom), <Alg>F</Alg> for front and <Alg>B</Alg> for back.
      </p>
      <ul>
        <li>
          The sign ' means the other direction. <Alg>R'</Alg> is a quarter turn anticlockwise. You say "R prime".
        </li>
        <li>
          The number 2 means a half turn, such as <Alg>U2</Alg>. The direction does not matter.
        </li>
      </ul>
      <Callout tone="warn">
        <p>
          "Clockwise" is always what you see when you look straight at that face. So <Alg>R</Alg> and <Alg>L</Alg> turn in
          opposite directions. When you look at the front, <Alg>R</Alg> moves the front stickers up, and <Alg>L</Alg> moves them
          down.
        </p>
      </Callout>

      <NotationPlayground />

      <h2>The middle slice</h2>
      <p>
        <Alg>M</Alg> turns the layer between left and right. It turns in the same direction as <Alg>L</Alg>, so the front stickers
        move down. <Alg>M'</Alg> moves them up. <Alg>M'</Alg> is easier for your hands, because you can pull it with your ring
        finger from behind. You will use this slice a lot in Roux, so start to practise it early.
      </p>
      <p>
        There are two more slices, but you do not often need them in Roux. <Alg>E</Alg> is the layer between the top and the bottom,
        and it turns like <Alg>D</Alg>. <Alg>S</Alg> is the layer between the front and the back, and it turns like <Alg>F</Alg>.
      </p>

      <h2>Wide turns</h2>
      <p>
        A small letter means: turn two layers together. <Alg>r</Alg> turns the right layer and the middle slice, in the same
        direction as <Alg>R</Alg>. It gives the same result as <Alg>R M'</Alg>, but it is only one move. You will use{' '}
        <Alg>r</Alg> very often in Roux, because it moves a piece on the right and an edge in the middle slice at the same time.
      </p>

      <h2>Rotations</h2>
      <p>
        <Alg>x</Alg>, <Alg>y</Alg> and <Alg>z</Alg> turn the whole cube. <Alg>x</Alg> turns like <Alg>R</Alg>, <Alg>y</Alg> turns
        like <Alg>U</Alg>, and <Alg>z</Alg> turns like <Alg>F</Alg>. They do not count as moves. You usually see them at the start
        of a solution. They tell you how to hold the cube.
      </p>

      <h2>How to hold the cube in this course</h2>
      <p>
        Always hold the cube with <strong>yellow on top, white on the bottom, green in front and red on the left</strong>. Do the
        scramble in this position. The First Block is always the red one on the left. This way, you always look for the same five
        pieces. Later, you can learn to start with other colours.
      </p>

      <h2>Keyboard</h2>
      <p>
        If you use a computer, you can turn every cube in this app with your keyboard. The keys are the same as in csTimer and in Onionhoney's Roux
        trainers. Put your index fingers on <Key>F</Key> and <Key>J</Key>. These two keys turn the top layer.
      </p>
      <figure className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="grid grid-cols-2 gap-x-6 px-4 py-2 sm:grid-cols-3 md:grid-cols-4">
          {KEY_ROWS.map(([move, keys]) => (
            <div key={move} className="flex items-center justify-between gap-3 border-b border-line py-1.5 text-[0.92rem]">
              <Alg>{move}</Alg>
              <span className="flex gap-1">
                {keys.split(' ').map((k) => (
                  <Key key={k}>{k}</Key>
                ))}
              </span>
            </div>
          ))}
        </div>
      </figure>
      <p>
        In the trainers, press <Key>Space</Key> for a new case, <Key>⌫</Key> to undo a move, and <Key>Esc</Key> to start the same
        case again.
      </p>
    </LessonPage>
  )
}
