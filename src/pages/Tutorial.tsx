import { Link } from 'react-router-dom'
import { SECTIONS, SHEET, TUTORIAL } from '../app/curriculum'
import { TrainerLinks } from '../app/TrainerLinks'
import { AlgDemo } from '../components/AlgDemo'
import { Alg, Callout } from '../components/Bits'
import { StepsCube } from '../components/widgets'
import { GROUP_BY_ID, PLACE_ALGS, TWIST_ALGS } from '../content/cmll'
import { TUTORIAL_SCRAMBLE, TUTORIAL_SOLVE } from '../content/demosTutorial'
import { STEP_VIEW } from '../lib/stepView'

const STEPS = SECTIONS.filter((s) => s.step !== null)

const TURNS: { alg: string; what: string }[] = [
  { alg: 'R', what: 'the right side' },
  { alg: 'L', what: 'the left side' },
  { alg: 'U', what: 'the top layer' },
  { alg: 'D', what: 'the bottom layer' },
  { alg: 'F', what: 'the front side' },
  { alg: 'B', what: 'the back side' },
  { alg: 'M', what: 'the middle slice, between left and right, in the same direction as L' },
  { alg: 'r', what: 'the right side and the middle slice together, in the same direction as R' },
]

/** The heading of a step, with the colour that the step has everywhere in the app. */
function StepHeading({ step, children }: { step: number; children: string }) {
  return (
    <h2 id={`step-${step}`} className="flex scroll-mt-20 items-baseline gap-3">
      <span aria-hidden className="size-5 shrink-0 rounded-[5px]" style={{ background: STEPS[step - 1].color }} />
      <span>
        Step {step}: {children}
      </span>
    </h2>
  )
}

function AlgList({ rows }: { rows: { name: string; hold: string; alg: string }[] }) {
  return (
    <figure className="rounded-xl border border-line bg-white">
      {rows.map((r) => (
        <div key={r.name} className="grid gap-x-5 gap-y-2 border-b border-line px-4 py-3 last:border-0 wide:grid-cols-[1fr_1fr]">
          <p className="text-[0.92rem] leading-snug text-ink-2">
            <strong className="block text-[1rem] text-ink">{r.name}</strong>
            {r.hold}
          </p>
          <p>
            <Alg>{r.alg}</Alg>
          </p>
        </div>
      ))}
    </figure>
  )
}

/** The whole method on one page, for people who look for a tutorial. The course has the details. */
export default function Tutorial() {
  return (
    <article className="mx-auto max-w-[62rem]">
      <header className="prose">
        <h1 className="text-[2rem] font-bold sm:text-[2.5rem] wide:text-[3rem]">{TUTORIAL.title}</h1>
        <p className="text-[1.18rem] leading-[1.5] text-ink-2">
          Learn the Roux method step by step, on one page. You will follow one full solve of a 3x3 Rubik’s Cube, from the
          scramble to the last move, and see why each move is there.
        </p>
      </header>

      <div className="prose mt-8 [&>figure]:max-w-none">
        <p>
          Roux is a way to solve the Rubik’s Cube with blocks. Many methods solve the cube layer by layer. With Roux, you
          build a block on the left and a block on the right. Then you solve the top corners, and then the last six edges.
          Gilles Roux, a cuber from France, published it in 2003.
        </p>
        <ol>
          {STEPS.map((s) => (
            <li key={s.key}>
              <Link to={`#step-${s.step}`}>
                {s.title}
                {s.short !== s.title && ` (${s.short})`}
              </Link>
              : {s.summary}
            </li>
          ))}
        </ol>
        <figure>
          <StepsCube />
        </figure>

        <h2>Before you start: how to read the moves</h2>
        <p>
          Each letter is a quarter turn of one part of the cube. Look at that side, and turn it in the same direction as a clock:
        </p>
        <ul>
          {TURNS.map((t) => (
            <li key={t.alg}>
              <Alg>{t.alg}</Alg> turns {t.what}.
            </li>
          ))}
        </ul>
        <p>
          A <Alg>R'</Alg> with a small line means the other direction. A <Alg>R2</Alg> with a 2 means a half turn. You can
          try every turn on a cube in <Link to="/basics#notation">How to read moves</Link>.
        </p>

        <h2>Scramble your cube like this</h2>
        <p>
          If you have a solved cube, you can do the same solve with your own hands. Hold it with{' '}
          <strong>yellow on top and green in front</strong>. Red is then on the left. Do these moves:
        </p>
        <p>
          <Alg>{TUTORIAL_SCRAMBLE}</Alg>
        </p>
        <p>
          If your cube is not solved yet, use the cube on the screen. Press <strong>Next step</strong> to see the moves.
        </p>

        <StepHeading step={1}>build the First Block</StepHeading>
        <p>
          The First Block (FB) is a 1x2x3 block on the left. It has the red centre, three edges and two corners. Nothing is
          solved yet, so you can use every turn. There are no algorithms to memorise. Build it in this order:
        </p>
        <ol>
          <li>
            <strong>The bottom edge.</strong> Put the white-red edge at the bottom-left.
          </li>
          <li>
            <strong>A square.</strong> Join a corner with its edge. This is called a pair. Then turn the pair into place, next
            to the bottom edge.
          </li>
          <li>
            <strong>The last pair.</strong> Do the same on the other side.
          </li>
        </ol>
        <AlgDemo {...TUTORIAL_SOLVE.fb} />
        <p>
          This is a lucky scramble, because one pair was already joined. Most First Blocks need about 8 moves with this
          order, and beginners often need 12 to 15. Every scramble is different, so learn the idea and not these moves. Read{' '}
          <Link to="/first-block#beginner-route">An easy way to build it</Link> for more examples.
        </p>

        <StepHeading step={2}>build the Second Block</StepHeading>
        <p>
          The Second Block (SB) is the same kind of block on the right, around the orange centre. The order is the same too:
          bottom edge, square, last pair. There is one new rule: do not break the First Block. So use only{' '}
          <Alg>U R r M</Alg> turns.
        </p>
        <p>
          The place where a pair goes is called a slot. For each pair, do three things: open the slot, move the pair above it,
          and close the slot.
        </p>
        <AlgDemo {...TUTORIAL_SOLVE.sb} block="sb" start="Starts where step 1 ended" />
        <p>
          With these steps, the Second Block needs about 12 moves on average. See more examples in{' '}
          <Link to="/second-block#route">the Second Block lesson</Link>.
        </p>

        <StepHeading step={3}>solve the top corners (CMLL)</StepHeading>
        <p>
          Now both blocks are finished, and you solve the four corners on top. This step is called CMLL. It is the only step
          where you need to memorise algorithms (fixed lists of moves). There are 42 cases, but beginners can use{' '}
          <strong>2-look CMLL</strong>. It has two short parts and only nine algorithms:
        </p>
        <ol>
          <li>
            <strong>First look:</strong> twist the corners until all four have yellow on top.
          </li>
          <li>
            <strong>Second look:</strong> move the corners to their correct places.
          </li>
        </ol>
        <AlgDemo
          {...TUTORIAL_SOLVE.cmll}
          mask={STEP_VIEW.cmll.mask}
          home="right"
          showMap={false}
          start="Starts where step 2 ended"
        />
        <Callout tone="tip" title="Start with only two algorithms">
          <p>
            You do not need all nine on the first day. If you do Sune again and again, you can twist every pattern correctly.
            The first algorithm for the second look also solves every case, but sometimes you must do it twice.
          </p>
        </Callout>

        <h2 id="algorithms" className="scroll-mt-20">
          All the algorithms you need for the Roux method
        </h2>
        <p>These seven algorithms are for the first look. They bring yellow to the top of every corner:</p>
        <AlgList rows={TWIST_ALGS.map((t) => ({ name: GROUP_BY_ID[t.group].name, hold: t.hold, alg: t.alg }))} />
        <p>These two are for the second look. They move the corners to their places:</p>
        <AlgList rows={PLACE_ALGS.map((p) => ({ name: p.name, hold: p.look, alg: p.alg }))} />
        <p>
          Do you know the CFOP method? Then you may know these two already. They are the J perm and the Y perm. Later, you can
          learn <Link to="/cmll/cases">all 42 CMLL cases</Link> and solve the corners with one algorithm.
        </p>
        <p>
          Do you want them on paper? <Link to={SHEET.path}>Print the algorithms or get the PDF</Link>.
        </p>

        <StepHeading step={4}>solve the last six edges (LSE)</StepHeading>
        <p>
          Only six edges and the centres between them are left. Use only <Alg>M</Alg> and <Alg>U</Alg> turns. They cannot
          break your blocks. This step has three parts:
        </p>
        <ol>
          <li>
            <strong>Fix the bad edges.</strong> First make sure that the yellow or white centre is on top. An edge is good when
            its yellow or white side faces up or down. If not, it is bad.
          </li>
          <li>
            <strong>Solve the left and right edges.</strong> Put the yellow-red and yellow-orange edges between their corners.
          </li>
          <li>
            <strong>Solve the middle slice.</strong> The last four edges and the centres go to their places.
          </li>
        </ol>
        <AlgDemo
          {...TUTORIAL_SOLVE.lse}
          mask={STEP_VIEW.lse.mask}
          home="right"
          showMap={false}
          start="Starts where step 3 ended"
        />
        <p>
          The arrow is the most important shape in this step. Turn the top until it points to the bad edge at the bottom. If
          that edge is at the front, do <Alg>M' U M'</Alg>. If it is at the back, do <Alg>M U M'</Alg>. If you have other bad
          edges, first make an arrow. The lesson <Link to="/last-six-edges#orienting">Fix the bad edges</Link> shows how.
        </p>

        <h2>How to practise</h2>
        <p>
          Do not try to be fast at first. Solve slowly and learn to see the blocks. Practise one step at a time, and start with
          the First Block, because it helps you the most. These free trainers give you new scrambles and show you good
          solutions:
        </p>
      </div>
      {/* Links that look like buttons stand outside of the text, which would underline them. */}
      <div className="mt-6">
        <TrainerLinks />
      </div>
      <div className="prose mt-6">
        <p>
          You can also <Link to="/solve/example">see a solution for any scramble</Link>, with an explanation for each part, or{' '}
          <Link to="/solve/timer">time your solves</Link> and see how long each step takes.
        </p>

        <h2>Common questions</h2>
        <h3>Is the Roux method good for beginners?</h3>
        <p>
          Yes, if you like to think about where the pieces go. You memorise little, but the First Block takes time to learn. It
          helps if you can already solve the cube with a simple method, but you do not have to.
        </p>
        <h3>Is Roux hard to learn?</h3>
        <p>
          The first weeks are harder than with other methods, because there is no list of cases for the blocks. After that, it
          gets easier. Read more in <Link to="/basics#pros-and-cons">Good and bad points</Link>.
        </p>
        <h3>How many algorithms does the Roux method have?</h3>
        <p>
          You can start with nine. The full method has 42 cases for the top corners. You solve both blocks and most of the last
          six edges without algorithms.
        </p>
        <h3>Is Roux faster than CFOP?</h3>
        <p>
          Both can be very fast. Roux needs fewer moves, about 48 for a solve, and CFOP needs about 55 to 60. But most of the
          fastest cubers use CFOP. <Link to="/basics#roux-vs-cfop">Compare Roux and CFOP</Link>.
        </p>
        <h3>Does Roux use OLL and PLL?</h3>
        <p>
          No. OLL and PLL are steps of CFOP. In Roux, CMLL solves the top corners, and then you solve the edges with{' '}
          <Alg>M</Alg> and <Alg>U</Alg> turns.
        </p>

        <h2>Learn each step in detail</h2>
        <p>
          This page shows the whole method. The free course has 37 short lessons that explain every part with more examples.
        </p>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/first-block" className="btn btn-primary">
          Start with the First Block
        </Link>
        <Link to="/" className="btn">
          See all lessons
        </Link>
      </div>
    </article>
  )
}
