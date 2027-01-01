import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { METHODS_PAGE, TUTORIAL } from '../app/curriculum'
import { Alg } from '../components/Bits'
import { IsoCube } from '../components/IsoCube'
import { METHODS, stepColor, type Method } from '../content/methods'

const CHOICES: { you: string; method: string; why: string }[] = [
  { you: 'You have never solved a cube', method: 'Beginner method', why: 'It is the easiest to learn, and there is a lot of help.' },
  { you: 'You want clear cases and many videos', method: 'CFOP', why: 'Most fast cubers use it, so most lessons are about it.' },
  { you: 'You want to memorise less and think more', method: 'Roux', why: 'You understand most of the solve, and you use few moves.' },
  { you: 'You like to plan, and you do not want to turn the whole cube', method: 'ZZ', why: 'After a hard first step, you turn only the left, right and top.' },
  { you: 'You solve for fun and want to understand every move', method: 'Petrus', why: 'You build blocks freely, and speed is not the main point.' },
]

const COLUMNS: { title: string; of: (m: Method) => string }[] = [
  { title: 'Moves for one solve', of: (m) => m.moves },
  { title: 'Algorithms to memorise', of: (m) => m.algorithms },
  { title: 'Turning the whole cube', of: (m) => m.turning },
  { title: 'The first weeks', of: (m) => m.start },
]

/** The cube after each step of a method. */
function StepPictures({ method }: { method: Method }) {
  return (
    <figure className="rounded-xl border border-line bg-white px-3 py-4 sm:px-5">
      <ol className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-4">
        {method.steps.map((s, i) => (
          <li key={s.name} className="flex flex-col items-center gap-1.5 text-center text-[0.86rem] leading-snug">
            <IsoCube color={stepColor(s)} label={`${method.name}, the cube after step ${i + 1}: ${s.name}`} className="h-24" />
            <span>
              <strong>{i + 1}.</strong> {s.name}
            </span>
          </li>
        ))}
      </ol>
    </figure>
  )
}

function MethodPart({ id, title, children }: { id: Method['id']; title: string; children: ReactNode }) {
  return (
    <>
      <h2 id={id} className="scroll-mt-20">
        {title}
      </h2>
      <StepPictures method={METHODS.find((m) => m.id === id)!} />
      {children}
    </>
  )
}

/** For people who are still choosing a method. Not part of the course. */
export default function Methods() {
  return (
    <article className="mx-auto max-w-[62rem]">
      <header className="prose">
        <h1 className="text-[2rem] font-bold sm:text-[2.5rem] wide:text-[3rem]">{METHODS_PAGE.title}</h1>
        <p className="text-[1.18rem] leading-[1.5] text-ink-2">
          There are many ways to solve a 3x3 Rubik’s Cube. This page compares the five best-known ones, so that you can choose the
          one that fits you: the beginner method, CFOP, Roux, ZZ and Petrus.
        </p>
      </header>

      <div className="prose mt-8 [&>figure]:max-w-none">
        <h2>The short answer</h2>
        <figure className="rounded-xl border border-line bg-white">
          {CHOICES.map((c) => (
            <div key={c.method} className="grid gap-x-5 gap-y-0.5 border-b border-line px-4 py-3 last:border-0 sm:grid-cols-[1fr_1fr]">
              <p className="text-ink-2">{c.you}</p>
              <p>
                <strong>{c.method}.</strong> <span className="text-ink-2">{c.why}</span>
              </p>
            </div>
          ))}
        </figure>
        <p>
          No method is the best one for everybody. You can be fast with CFOP, Roux and ZZ. If you enjoy a method, you will practise
          it more, and practice matters most.
        </p>

        <h2>All five side by side</h2>
        <figure className="overflow-hidden rounded-xl border border-line bg-white">
          <table className="w-full border-collapse text-left text-[0.92rem] max-sm:block">
            <thead className="max-sm:hidden">
              <tr className="border-b border-line text-ink-3">
                <th className="px-4 py-3 font-medium">Method</th>
                {COLUMNS.map((c) => (
                  <th key={c.title} className="px-3 py-3 font-medium">
                    {c.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {METHODS.map((m) => (
                <tr key={m.id} className="border-b border-line align-top last:border-0 max-sm:block max-sm:px-4 max-sm:py-3">
                  <th className="px-4 py-3 font-semibold max-sm:block max-sm:p-0 max-sm:pb-1">{m.name}</th>
                  {COLUMNS.map((c) => (
                    <td key={c.title} className="px-3 py-3 text-ink-2 max-sm:block max-sm:px-0 max-sm:py-0.5">
                      <span className="text-ink-3 sm:hidden">{c.title}: </span>
                      {c.of(m)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
        <p className="text-[0.88rem] text-ink-3">
          The numbers of moves are for people with experience, except for the beginner method. Everybody needs more moves at the start.
        </p>

        <p>
          The pictures below show the cube after each step. The colours are the pieces that are solved, and dark grey is not solved
          yet. You cannot see the left side, the back and the bottom of the cube in them.
        </p>

        <MethodPart id="beginner" title="Beginner method: the easiest start">
          <p>
            Most people learn this method first. You solve the bottom layer, then the middle layer, then the top layer, so it is also
            called layer by layer. It has short steps, and you memorise only a few algorithms.
          </p>
          <p>
            It needs many moves, so it is slow. That is not a problem at the start: you learn how the pieces move, and every other
            method becomes easier.
          </p>
        </MethodPart>

        <MethodPart id="cfop" title="CFOP: the most popular method for speed">
          <p>
            CFOP is like the beginner method, but faster. Many people call it the Fridrich method, after Jessica Fridrich, who made
            it well known. The name CFOP comes from its steps: cross, F2L (the first two layers), OLL (yellow on the whole top side)
            and PLL (the last pieces). In F2L, you solve a corner and an edge together, as a pair.
          </p>
          <p>
            Most record holders use CFOP. It has clear cases, and you can find a lesson for every question. But you have to memorise
            many algorithms, and you turn the whole cube during the solve.
          </p>
        </MethodPart>

        <MethodPart id="roux" title="Roux: few moves and few algorithms">
          <p>
            You build a block on the left side and a block on the right side. Then you solve the top corners with one algorithm, and
            the last six edges with only <Alg>M</Alg> and <Alg>U</Alg> turns.
          </p>
          <p>
            Roux needs fewer moves than CFOP, and after the First Block you never have to turn the whole cube. It is also very good
            for solving with one hand. The hard part is the start: you must learn to see the blocks, and to turn the middle slice
            quickly. Read more in <Link to="/basics#roux-vs-cfop">Roux and CFOP</Link>.
          </p>
        </MethodPart>

        <MethodPart id="zz" title="ZZ: a hard first step, then an easy flow">
          <p>
            In the first step, you turn all edges the correct way and solve the cross at the same time. After that, you need only{' '}
            <Alg>L</Alg>, <Alg>R</Alg> and <Alg>U</Alg> turns for the first two layers. The top layer is easier too, because its edges
            are already correct.
          </p>
          <p>
            You never have to turn the whole cube, and that is good for solving with one hand. But it is hard to plan the first step
            in 15 seconds, and fewer people use ZZ, so there are fewer lessons.
          </p>
        </MethodPart>

        <MethodPart id="petrus" title="Petrus: one block that grows">
          <p>
            You build a 2x2x2 block, make it bigger, and then turn all other edges the correct way. After that, you finish the first
            two layers with only two sides, and solve the top layer. In the pictures, the block is at the front, so that you can see
            it. Lars Petrus made this method in 1981.
          </p>
          <p>
            It needs few moves, and it teaches you to understand the cube. Today, few of the fastest cubers use it, because its turns
            are harder to do quickly.
          </p>
        </MethodPart>

        <h2>Common questions</h2>
        <h3>What is the easiest Rubik’s Cube method?</h3>
        <p>
          The beginner method, also called layer by layer. It has short steps and only a few algorithms. If you can already solve the cube that way, CFOP is the
          easiest next step, because its steps are similar.
        </p>
        <h3>What is the fastest Rubik’s Cube method?</h3>
        <p>
          Most of the fastest cubers in the world use CFOP. Some of them use Roux. So the method does not decide how fast you are.
          For most people, practice makes a much bigger difference.
        </p>
        <h3>Which one should I learn: CFOP, Roux or ZZ?</h3>
        <p>
          Choose CFOP if you like clear cases and do not mind memorising. Choose Roux if you like to find your own solution and want
          fewer algorithms. Choose ZZ if you enjoy planning, and you do not want to turn the whole cube.
        </p>
        <h3>Can I change to another method later?</h3>
        <p>
          Yes, many people do. You will be slower for some weeks. But you keep your quick turns, and you still know how to follow the
          pieces. You can also use one method for speed and another one for fun.
        </p>
        <h3>Are there other methods?</h3>
        <p>Yes, many more. Many of them change one step of these five methods, or mix two of them. Learn one of the five first.</p>

        <h2>Do you want to try Roux?</h2>
        <p>
          Kyoobix is a free course for the Roux method, so we like it very much. The tutorial shows one full solve on a 3D cube, and
          you can follow it with your own cube. After that, you will know if Roux is for you.
        </p>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to={TUTORIAL.path} className="btn btn-primary">
          Try the Roux tutorial
        </Link>
        <Link to="/basics#pros-and-cons" className="btn">
          Good and bad points of Roux
        </Link>
      </div>
    </article>
  )
}
