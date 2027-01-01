import { Link } from 'react-router-dom'
import { StepBadge } from '../app/StepBadge'
import { TrainerLinks } from '../app/TrainerLinks'
import { ABOUT, METHODS_PAGE, SECTIONS, TUTORIAL, oldLessonPath } from '../app/curriculum'
import { StepsCube } from '../components/widgets'
import { useDonePages } from '../lib/donePages'

export default function Overview() {
  const [done] = useDonePages()
  return (
    <div className="mx-auto max-w-[66rem]">
      <section className="mb-9 wide:hidden">
        <h2 className="mb-3 text-[1.3rem] font-semibold">Trainers</h2>
        <TrainerLinks />
      </section>

      <header className="max-w-[46rem]">
        <h1 className="text-[2.7rem] leading-[1.05] font-bold wide:text-[3.6rem]">Learn the Roux method step by step</h1>
        <p className="mt-5 text-[1.2rem] leading-[1.5] text-ink-2">
          Kyoobix is a free Roux trainer. Roux is a way to solve the Rubik’s Cube in four steps: a block on the left, a block
          on the right, the top corners and the last six edges. You need to memorise only a few moves. In this course you learn
          each step on a cube that you can turn on the screen.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/basics" className="btn btn-primary">
            Start: what is Roux?
          </Link>
          <Link to={TUTORIAL.path} className="btn">
            {TUTORIAL.short}
          </Link>
          <Link to="/solve/example" className="btn">
            Watch a full solve
          </Link>
        </div>
        <p className="mt-4 text-[0.95rem] text-ink-2">
          Are you still choosing a method?{' '}
          <Link to={METHODS_PAGE.path} className="underline decoration-line underline-offset-3 hover:decoration-ink">
            Compare Roux with CFOP, ZZ and others
          </Link>
          .
        </p>
      </header>

      <section className="mt-10">
        <h2 className="text-[1.3rem] font-semibold">The four steps</h2>
        <p className="mt-1 mb-4 max-w-[42rem] text-[0.95rem] text-ink-2">
          Choose a step to see which pieces it solves. The pieces that you do not need yet are grey. In every lesson, hold
          the cube with yellow on top, green in front and red on the left.
        </p>
        <StepsCube />
      </section>

      <section className="mt-12">
        <h2 className="text-[1.3rem] font-semibold">The course</h2>
        <p className="mt-1 max-w-[42rem] text-[0.95rem] text-ink-2">
          Every step has one page with its lessons, and a trainer. Read a little, practise, and then go to the next step.
        </p>
        <ol className="mt-4 flex flex-col gap-3">
          {SECTIONS.map((s) => {
            const finished = s.lessons.filter((l) => done.includes(oldLessonPath(s, l.id))).length
            return (
              <li key={s.key} className="rounded-xl border border-line bg-white p-4 wide:px-5">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <div className="grid min-w-0 flex-1 basis-72 grid-cols-[auto_minmax(0,1fr)] gap-x-4">
                    <StepBadge section={s} className="row-span-2 size-8 rounded-[7px] text-[1rem]" />
                    <h3 className="text-[1.15rem] font-semibold">
                      {s.path ? (
                        <Link to={s.path} className="hover:underline">
                          {s.title}
                        </Link>
                      ) : (
                        s.title
                      )}
                      {finished > 0 && (
                        <span className="ml-3 text-[0.84rem] font-normal text-ink-3">
                          {finished} of {s.lessons.length} done
                        </span>
                      )}
                    </h3>
                    <p className="mt-0.5 text-[0.95rem] text-ink-2">{s.summary}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {s.path && (
                      <Link to={s.path} className="btn btn-quiet">
                        Learn
                      </Link>
                    )}
                    {s.tools
                      .filter((t) => !s.path || t.path.endsWith('/trainer'))
                      .map((t) => (
                        <Link key={t.path} to={t.path} className="btn btn-quiet">
                          {s.path ? 'Practise' : t.title}
                        </Link>
                      ))}
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      <footer className="mt-12 flex flex-wrap items-center gap-x-4 border-t border-line pt-5 text-[0.92rem] text-ink-2">
        <span>Made by Nat M</span>
        <Link to={ABOUT.path} className="inline-flex items-center underline decoration-line underline-offset-3 hover:decoration-ink touch:min-h-11">
          {ABOUT.title}
        </Link>
      </footer>
    </div>
  )
}
