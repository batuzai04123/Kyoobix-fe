import { Link } from 'react-router-dom'
import { useDonePages } from '../app/Shell'
import { SECTIONS } from '../app/curriculum'
import { StepsCube } from '../components/widgets'

export default function Overview() {
  const [done] = useDonePages()
  return (
    <div className="mx-auto max-w-[66rem]">
      <header className="max-w-[46rem]">
        <h1 className="text-[2.7rem] leading-[1.05] font-bold wide:text-[3.6rem]">Learn Roux one block at a time</h1>
        <p className="mt-5 text-[1.2rem] leading-[1.5] text-ink-2">
          Roux solves the cube in four steps: a block on the left, a block on the right, the top corners, and the six
          edges that remain. Most of it is understood rather than memorised. This course teaches each step with a cube
          you can turn, and it starts where your speed is decided: the first block.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/basics/what-is-roux" className="btn btn-primary">
            Start with what Roux is
          </Link>
          <Link to="/solve/example" className="btn">
            Watch a whole solve, explained
          </Link>
        </div>
      </header>

      <section className="mt-10">
        <h2 className="text-[1.3rem] font-semibold">The four steps</h2>
        <p className="mt-1 mb-4 max-w-[42rem] text-[0.95rem] text-ink-2">
          Pick a step to see which pieces it solves. Everything that does not matter yet is grey, here and in every
          lesson. The cube is held the same way throughout: yellow on top, green in front, red on the left.
        </p>
        <StepsCube />
      </section>

      <section className="mt-12">
        <h2 className="text-[1.3rem] font-semibold">The course</h2>
        <ol className="mt-4 flex flex-col gap-3">
          {SECTIONS.map((s) => {
            const finished = s.pages.filter((p) => done.includes(p.path)).length
            return (
              <li key={s.key} className="rounded-xl border border-line bg-white p-5">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span
                    className="grid size-7 place-items-center self-center rounded-[6px] text-[0.9rem] font-bold text-white"
                    style={{ background: s.color, color: s.key === 'cmll' ? 'var(--color-ink)' : undefined }}
                  >
                    {s.step ?? ''}
                  </span>
                  <h3 className="text-[1.15rem] font-semibold">{s.title}</h3>
                  <span className="text-[0.84rem] text-ink-3">
                    {finished} of {s.pages.length} done
                  </span>
                </div>
                <p className="mt-2 max-w-[44rem] text-[0.95rem] text-ink-2">{s.summary}</p>
                <ul className="mt-3 grid gap-x-8 gap-y-1 sm:grid-cols-2">
                  {s.pages.map((p) => (
                    <li key={p.path} className="flex items-baseline gap-2 text-[0.92rem]">
                      <span
                        className={`size-2 shrink-0 translate-y-[-1px] rounded-[2px] ${done.includes(p.path) ? 'bg-st-green' : 'bg-masked'}`}
                      />
                      <span>
                        <Link to={p.path} className="font-medium underline decoration-line underline-offset-3 hover:decoration-ink">
                          {p.title}
                        </Link>
                        <span className="text-ink-3"> {p.blurb}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
