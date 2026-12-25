import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LessonPage } from '../app/Shell'
import { Alg, Callout, Key } from '../components/Bits'
import { NotationPlayground, StepsCube } from '../components/widgets'
import { KEY_TO_MOVE } from '../lib/keys'

/* ------------------------------------------------------------------ */

export function WhatIsRoux() {
  return (
    <LessonPage
      path="/basics/what-is-roux"
      lead="Roux is a speedsolving method built on two ideas: build blocks instead of layers, and never turn the whole cube around."
    >
      <p>
        The method was published in 2003 by the French cuber Gilles Roux. Most methods of the time, and the most popular
        one today (CFOP), solve the cube layer by layer from the bottom up. Roux does something else. It builds a
        1x2x3 block on the left, the same on the right, and then finishes what is left on top and down the middle.
      </p>

      <h2>Four steps</h2>
      <figure>
        <StepsCube />
      </figure>
      <ol>
        <li>
          <strong>First Block (FB).</strong> A 1x2x3 on the left side: one centre, three edges, two corners. Nothing is
          solved yet, so every turn is allowed and there are many ways to do it. No memorised sequences at all.
        </li>
        <li>
          <strong>Second Block (SB).</strong> The mirror image on the right. To keep the first block safe you use only
          the right layer, the top layer and the middle slice: <Alg>R</Alg>, <Alg>r</Alg>, <Alg>U</Alg> and <Alg>M</Alg>.
          Still no memorised sequences.
        </li>
        <li>
          <strong>CMLL.</strong> The four corners of the top layer, in one memorised sequence. There are 42 cases. You
          can begin with nine sequences and solve the corners in two looks instead.
        </li>
        <li>
          <strong>Last Six Edges (LSE).</strong> Six edges and four centres remain, and they are finished with only{' '}
          <Alg>M</Alg> and <Alg>U</Alg> turns, in three small sub-steps. Mostly understanding, very little memory.
        </li>
      </ol>

      <h2>What a solve adds up to</h2>
      <p>
        An experienced Roux solver uses about 48 moves per solve, roughly 8 for the first block, 15 for the second, 11
        for the corners and 14 for the last six edges. A beginner will use more, mostly in the blocks, and that is
        where practice pays back fastest.
      </p>
      <p>
        Two things make it feel different from other methods. Your hands never let go to turn the cube around, because
        every step is designed to be done from one grip. And the ending is a rapid run of middle-slice and top-layer
        turns that looks like nothing else in cubing.
      </p>

      <Callout title="Why this course starts with the first block">
        <p>
          The first block is the only step you can plan completely before the timer starts, and the only step with no
          restrictions. A good one takes seven moves; a wandering one takes fifteen and leaves you lost for the second
          block. Solving it well is the largest single difference between a slow Roux solve and a fast one.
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
      lead="People choose Roux because it asks for fewer moves, fewer memorised sequences and more thinking. Whether that is a good trade depends on what you enjoy."
    >
      <h2>Fewer moves</h2>
      <p>
        Roux averages about 48 moves a solve against roughly 55 to 60 for CFOP. The saving comes from how the method is
        built: almost every turn in a block puts a piece where it belongs, and very few turns exist only to undo
        something.
      </p>

      <h2>No cube rotations</h2>
      <p>
        After the first block the cube stays in one orientation until it is solved. Turning the whole cube costs time
        and breaks your view of the pieces. Roux removes it by design: the second block uses only <Alg>R r U M</Alg>,
        the corners use sequences that keep both blocks, and the ending uses only <Alg>M U</Alg>.
      </p>

      <h2>Very little to memorise</h2>
      <p>
        Both blocks and most of the last six edges are solved by understanding. The only memory work is the corner
        step: nine sequences to start, 42 for the full set. Full CFOP needs 78 (57 for orienting the last layer, 21 for
        permuting it).
      </p>

      <h2>Easier to see what comes next</h2>
      <p>
        Once the first block is done, a third of the cube is finished and sits out of the way on the left. The pieces
        you still need can only be in the top layer, the right layer or the middle slice. Fewer hiding places means you
        find the next piece sooner.
      </p>

      <h2>You can plan the whole first step</h2>
      <p>
        A competition gives you 15 seconds to inspect the cube. A first block is short enough, about seven moves, to
        plan from start to finish in that time. Good solvers start the timer already knowing where the block will be
        and what the second block's first pair looks like.
      </p>

      <h2>Strong one-handed</h2>
      <p>
        Roux is the most common method among top one-handed solvers. The move set is small, there are no rotations, and
        middle-slice turns can be done by pushing the cube against the table.
      </p>

      <h2>It rewards understanding</h2>
      <p>
        Because the blocks are not solved by recipe, two solvers will solve the same scramble differently, and you keep
        finding better solutions for years. If you like puzzles more than drills, this is the part that keeps Roux
        interesting.
      </p>

      <Callout tone="note" title="The honest cost">
        <p>
          The first few weeks are harder than with a recipe-based method. Nobody can hand you a list of cases for the
          first block; you have to learn to see it. The lessons in step 1 are built to shorten exactly that stretch.
          The full list of trade-offs is in <Link to="/basics/pros-and-cons">Strengths and weaknesses</Link>.
        </p>
      </Callout>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

const COMPARE: { topic: string; roux: ReactNode; cfop: ReactNode }[] = [
  {
    topic: 'Shape of a solve',
    roux: 'Left block, right block, top corners, last six edges.',
    cfop: 'Bottom cross, four corner-edge pairs (F2L), orient the top (OLL), permute the top (PLL).',
  },
  { topic: 'Moves per solve', roux: 'About 48.', cfop: 'About 55 to 60.' },
  {
    topic: 'Memorised sequences',
    roux: '42 for the corners (start with 9). Optional extras for the last six edges.',
    cfop: '78 for the last layer (start with about 16).',
  },
  {
    topic: 'Turning the whole cube',
    roux: 'None after the first block.',
    cfop: 'Usually one to three during F2L.',
  },
  {
    topic: 'Turns you use most',
    roux: (
      <>
        <Alg>R r U M</Alg>, with a lot of middle-slice turning at the end.
      </>
    ),
    cfop: (
      <>
        <Alg>R U L F D</Alg>, almost no slice turns.
      </>
    ),
  },
  {
    topic: 'Planning in inspection',
    roux: 'The whole first block, about 7 moves, and often a glimpse of the second.',
    cfop: 'The whole cross, up to 8 moves, and often the first pair.',
  },
  {
    topic: 'Understood or memorised',
    roux: 'Blocks and most of the ending are understood. Only the corners are memorised.',
    cfop: 'Cross and F2L are understood (F2L is often learned as cases). The whole last layer is memorised.',
  },
  {
    topic: 'First weeks',
    roux: 'Steeper. Block building has no recipe, and the middle slice feels awkward at first.',
    cfop: 'Gentler. Every step has clear cases, and there are far more tutorials.',
  },
  {
    topic: 'Finding the next piece',
    roux: 'Gets easier as you go: pieces can only be on top, on the right or in the middle.',
    cfop: 'Pieces can hide in any unsolved slot, including the back.',
  },
  {
    topic: 'One-handed',
    roux: 'Excellent.',
    cfop: 'Good.',
  },
  {
    topic: 'Bigger cubes',
    roux: 'Works, but most big-cube solvers switch to a CFOP-style finish.',
    cfop: 'Carries straight over to 4x4 and up.',
  },
  {
    topic: 'At the top level',
    roux: 'Proven at world-class speed; the fastest solvers use both methods.',
    cfop: 'Used by most record holders and by most cubers overall.',
  },
]

export function RouxVsCfop() {
  return (
    <LessonPage
      path="/basics/roux-vs-cfop"
      lead="CFOP is the method most cubers use, so it is the natural yardstick. Neither is better outright: they are fast in different ways."
    >
      <figure className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[40rem] border-collapse text-left text-[0.92rem]">
          <thead>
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
          <tbody>
            {COMPARE.map((row) => (
              <tr key={row.topic} className="border-b border-line align-top last:border-0">
                <th className="px-4 py-3 font-medium">{row.topic}</th>
                <td className="px-4 py-3 text-ink-2">{row.roux}</td>
                <td className="px-4 py-3 text-ink-2">{row.cfop}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>

      <h2>How to read this</h2>
      <p>
        Roux spends fewer moves and asks for less memory, and pays for it with a harder start and a move (the middle
        slice) that takes time to turn quickly. CFOP spends more moves, but each one is easy to turn fast and easy to
        learn from a list.
      </p>
      <p>
        If you already solve with CFOP, you bring useful things with you: finger tricks for <Alg>R</Alg> and{' '}
        <Alg>U</Alg>, pair-building instincts from F2L, and several last-layer sequences that double as corner
        sequences in Roux. What you have to unlearn is solving the bottom first and reaching for a rotation whenever a
        piece is at the back.
      </p>
    </LessonPage>
  )
}

/* ------------------------------------------------------------------ */

export function ProsCons() {
  return (
    <LessonPage
      path="/basics/pros-and-cons"
      lead="Every method buys something and pays for it somewhere else. Here is the whole bill for Roux."
    >
      <h2>Strengths</h2>
      <ul>
        <li>
          <strong>Low move count.</strong> About 48 moves a solve, among the lowest of the popular methods.
        </li>
        <li>
          <strong>No rotations.</strong> One grip from the end of the first block to the end of the solve.
        </li>
        <li>
          <strong>Little memorisation.</strong> Nine sequences get you solving; 42 completes the method.
        </li>
        <li>
          <strong>Clearer view as you go.</strong> Finished blocks sit at the sides, and unsolved pieces have few
          places left to be.
        </li>
        <li>
          <strong>A fully plannable first step.</strong> The first block fits inside the 15 seconds of inspection.
        </li>
        <li>
          <strong>Fast, simple ending.</strong> The last six edges use two kinds of turn and flow at high speed.
        </li>
        <li>
          <strong>Excellent one-handed.</strong>
        </li>
        <li>
          <strong>Room to grow.</strong> Block building keeps improving for years; there is always a shorter block.
        </li>
      </ul>

      <h2>Weaknesses</h2>
      <ul>
        <li>
          <strong>A hard beginning.</strong> No recipe exists for the first block. You have to build the skill of
          seeing it, and early solves are slow and frustrating.
        </li>
        <li>
          <strong>Middle-slice turns.</strong> <Alg>M</Alg> turns are harder to do quickly and accurately than face
          turns, they need a cube that is set up to allow them, and a slightly missed one locks the cube up.
        </li>
        <li>
          <strong>Thinking under the clock.</strong> Less of the solve runs on memory, so a lapse in concentration
          costs more than it does in a recipe-driven method.
        </li>
        <li>
          <strong>Hidden pieces in the first block.</strong> The block is built on the left and bottom, the two faces
          you see least. You have to learn to track pieces you are not looking at.
        </li>
        <li>
          <strong>Fewer teachers.</strong> Far fewer people use Roux, so there are fewer tutorials, example solves and
          people at a competition to ask.
        </li>
        <li>
          <strong>Less carry-over.</strong> The skills transfer less directly to big cubes than CFOP's do.
        </li>
      </ul>

      <Callout tone="tip" title="How this course deals with the weaknesses">
        <p>
          The hard beginning and the hidden pieces are what step 1 is for: the trainer greys out everything except the
          block, floats the hidden faces behind the cube, and tells you after every turn how far you are from done.
          Turning the middle slice well has its own lesson, with drills, in step 4.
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
      ['FB', 'First Block. The 1x2x3 on the left.'],
      ['SB', 'Second Block. The 1x2x3 on the right.'],
      ['F2B', 'First Two Blocks. Steps 1 and 2 together.'],
      ['CMLL', 'Corners of the Last Layer, with the M slice left free. The step that solves the four top corners.'],
      ['LSE or L6E', 'Last Six Edges. The final step.'],
      ['EO', 'Edge Orientation. First part of LSE (also written 4a): making all six edges face the right way.'],
      ['UL/UR', 'Second part of LSE (4b): solving the top-left and top-right edges.'],
      ['4c', 'Third part of LSE: solving the four edges left in the middle slice.'],
      ['EOLR', 'Doing EO and setting up UL/UR in one go. An advanced way to do LSE.'],
      ['2-look CMLL', 'Solving the corners in two shorter steps (twist them, then place them) with nine sequences.'],
    ],
  },
  {
    group: 'Parts of a block',
    items: [
      ['Pair', 'A corner and an edge joined the way they are in the finished block.'],
      ['Square', 'A 1x2x2: a pair plus the bottom edge. FS and SS mean first and second square.'],
      ['Line', 'A 1x1x3: two corners with the bottom edge between them.'],
      ['DL edge, DR edge', 'The bottom edge of the first block (down-left) and of the second (down-right).'],
      ['Last pair', 'The pair that completes a block. Sometimes written FBLP for the first block.'],
      ['Slot or gap', 'The empty place a pair is about to go into.'],
      ['FB+DR, FB+SS', 'The first block plus one or more second-block pieces, planned together.'],
      ['Framework', 'A position a few moves from a finished block that you can complete without thinking.'],
    ],
  },
  {
    group: 'Naming pieces and places',
    items: [
      ['U D L R F B', 'The six faces: Up, Down, Left, Right, Front, Back.'],
      ['Two letters', 'An edge, named by the two faces it touches. UF is the edge between top and front.'],
      ['Three letters', 'A corner. DLF is the corner at the bottom, left and front.'],
      ['M slice', 'The middle layer between left and right. It holds four edges and four centres.'],
      ['Oriented, misoriented', 'Whether a piece is turned the right way round where it sits. Also called good and bad.'],
      ['Flipped, twisted', 'A misoriented edge is flipped; a misoriented corner is twisted.'],
    ],
  },
  {
    group: 'Counting and speed',
    items: [
      ['STM', 'Slice Turn Metric. Every turn counts as one, including slice and wide turns. The usual count for Roux.'],
      ['HTM', 'Half Turn Metric. Like STM, but a slice turn counts as two.'],
      ['TPS', 'Turns per second.'],
      ['Alg', 'Algorithm: a memorised sequence of moves.'],
      ['Case', 'One situation a step can present, with its own solution.'],
      ['AUF', 'Adjust U Face: a top-layer turn to line things up before or after a sequence.'],
    ],
  },
  {
    group: 'Solving language',
    items: [
      ['Inspection', 'The 15 seconds you get to look at the cube before a timed solve.'],
      ['Lookahead', 'Finding your next pieces while your hands finish the current ones.'],
      ['Block building', 'Solving by joining pieces into pairs and blocks instead of following fixed cases.'],
      ['Intuitive', 'Solved by understanding, with no memorised sequence.'],
      ['Recognition', 'Working out which case you have.'],
      ['Cancellation', 'When the end of one step and the start of the next merge into fewer moves.'],
      ['Influencing', 'Choosing between equal moves so that the next step comes out easier.'],
      ['Regrip', 'Changing how you hold the cube. Costs time; good solutions avoid it.'],
      ['Finger trick', 'A way of flicking a layer with one finger instead of turning it with the wrist.'],
      ['Colour neutral (CN)', 'Able to start with any block. "x2 y neutral" means starting with white or yellow on the bottom and any side.'],
      ['OH', 'One-handed solving.'],
      ['Reconstruction', 'A written record of every move in a real solve.'],
    ],
  },
]

export function Terms() {
  return (
    <LessonPage
      path="/basics/terms"
      lead="Roux tutorials and forum posts are dense with abbreviations. These are the ones you will meet, grouped by what they describe."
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
      lead="Every solution in this course is written as a row of letters. Each letter is one turn. Try them on the cube below as you read."
    >
      <h2>Faces</h2>
      <p>
        A capital letter turns one outer layer a quarter turn clockwise, as seen when you look straight at that face:{' '}
        <Alg>R</Alg> right, <Alg>L</Alg> left, <Alg>U</Alg> up, <Alg>D</Alg> down, <Alg>F</Alg> front, <Alg>B</Alg>{' '}
        back.
      </p>
      <ul>
        <li>
          An apostrophe means the other way: <Alg>R'</Alg> ("R prime") is a quarter turn anticlockwise.
        </li>
        <li>
          A 2 means a half turn: <Alg>U2</Alg>. Direction does not matter for a half turn.
        </li>
      </ul>
      <Callout tone="warn">
        <p>
          "Clockwise" is always judged facing that side. <Alg>R</Alg> and <Alg>L</Alg> therefore turn in opposite
          directions as you look at the cube from the front: <Alg>R</Alg> moves the front stickers up,{' '}
          <Alg>L</Alg> moves them down.
        </p>
      </Callout>

      <NotationPlayground />

      <h2>The middle slice</h2>
      <p>
        <Alg>M</Alg> turns the layer between left and right, in the same direction as <Alg>L</Alg>: the front stickers
        move down. <Alg>M'</Alg> moves them up, and is the more comfortable of the two, pushed with a ring finger from
        underneath. Roux uses this slice more than any other method, so it is worth getting used to early.
      </p>
      <p>
        The other two slices exist but are rare in Roux: <Alg>E</Alg> is the layer between top and bottom and follows{' '}
        <Alg>D</Alg>; <Alg>S</Alg> is the layer between front and back and follows <Alg>F</Alg>.
      </p>

      <h2>Wide turns</h2>
      <p>
        A lowercase letter turns two layers at once: the face and the slice next to it. <Alg>r</Alg> is the right layer
        and the middle slice together, turning the way <Alg>R</Alg> does. It is the same as doing <Alg>R M'</Alg>, but
        it counts as one move and is turned as one. In Roux, <Alg>r</Alg> is everywhere, because it moves a
        middle-slice edge and a right-layer piece in a single stroke.
      </p>

      <h2>Rotations</h2>
      <p>
        <Alg>x</Alg>, <Alg>y</Alg> and <Alg>z</Alg> turn the whole cube: <Alg>x</Alg> the way <Alg>R</Alg> turns,{' '}
        <Alg>y</Alg> the way <Alg>U</Alg> turns, <Alg>z</Alg> the way <Alg>F</Alg> turns. They do not count as moves.
        You will mostly see them at the very start of a solution, to say how to hold the cube.
      </p>

      <h2>How this course holds the cube</h2>
      <p>
        Everything here assumes <strong>yellow on top, white on the bottom, green in front and red on the left</strong>.
        A scramble is applied in that position and the first block is the red one, on the left, sitting on white.
        Holding it one way while you learn means the same five pieces are always the ones to look for. Choosing between
        several blocks comes later.
      </p>

      <h2>Keyboard</h2>
      <p>
        Every cube in this course can be turned from the keyboard. The layout is the one used by csTimer and by
        Onionhoney's Roux trainers. Your index fingers rest on <Key>F</Key> and <Key>J</Key>, which turn the top layer.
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
        In the trainer, <Key>Space</Key> gives a new case, <Key>⌫</Key> takes back a move and <Key>Esc</Key> starts the
        case again.
      </p>
    </LessonPage>
  )
}
