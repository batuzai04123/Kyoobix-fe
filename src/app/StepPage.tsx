import { createContext, useContext, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useDonePages } from '../lib/donePages'
import { PRACTISE, STEPS, findLesson, lessonLink, oldLessonPath, type Lesson as LessonEntry, type Section, type StepKey } from './curriculum'
import { partId } from './partId'

const InLesson = createContext('')

/** A heading inside a lesson. The "On this page" list shows it while the reader is in that lesson. */
export function Sub({ children }: { children: string }) {
  return <h3 id={partId(useContext(InLesson), children)}>{children}</h3>
}

/** One lesson: a part of the page of its step. Its title comes from the course list. */
export function Lesson({ id, lead, children }: { id: string; lead: ReactNode; children: ReactNode }) {
  const [done, setDone] = useDonePages()
  const found = findLesson(id)
  if (!found) return null
  const { section, lesson } = found
  const key = oldLessonPath(section, id)
  const isDone = done.includes(key)
  return (
    <InLesson value={id}>
      <section id={id} className="lesson">
        <header className="prose">
          <h2>{lesson.title}</h2>
          <p className="text-[1.1rem] leading-[1.5] text-ink-2">{lead}</p>
        </header>
        <div className="prose mt-6 [&>figure]:max-w-none">{children}</div>
        <button
          type="button"
          className="btn btn-quiet mt-7"
          aria-pressed={isDone}
          onClick={() => setDone(isDone ? done.filter((p) => p !== key) : [...done, key])}
        >
          <span className={`size-3 rounded-[3px] ${isDone ? 'bg-st-green' : 'bg-masked'}`} />
          {isDone ? 'Marked as done' : 'Mark as done'}
        </button>
      </section>
    </InLesson>
  )
}

interface Place {
  lesson: string | null
  part: string | null
}
interface Part {
  id: string
  title: string
}

/** The lesson on the screen, the heading in it that was passed last, and all headings of that lesson. */
function usePlace(): Place & { parts: Part[] } {
  const [place, setPlace] = useState<Place & { parts: Part[] }>({ lesson: null, part: null, parts: [] })
  useEffect(() => {
    let frame = 0
    const look = () => {
      frame = 0
      // A heading counts as passed a little before it reaches the top, where the eyes are.
      const line = Math.max(190, window.innerHeight * 0.3)
      const passed = [...document.querySelectorAll<HTMLElement>('.lesson, .lesson h3[id]')].filter((e) => e.getBoundingClientRect().top <= line)
      const last = passed.at(-1)
      const box = last?.closest<HTMLElement>('.lesson') ?? null
      const next: Place = { lesson: box?.id ?? null, part: last && last !== box ? last.id : null }
      setPlace((was) => {
        if (was.lesson === next.lesson && was.part === next.part) return was
        const parts =
          was.lesson === next.lesson
            ? was.parts
            : [...(box?.querySelectorAll('h3[id]') ?? [])].map((h) => ({ id: h.id, title: h.textContent ?? '' }))
        return { ...next, parts }
      })
    }
    const soon = () => {
      frame ||= requestAnimationFrame(look)
    }
    look()
    window.addEventListener('scroll', soon, { passive: true })
    window.addEventListener('resize', soon)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', soon)
      window.removeEventListener('resize', soon)
    }
  }, [])
  return place
}

/** Every lesson of the step. The one on the screen is marked, and shows its headings. */
function PartList({ section, place, onPick }: { section: Section; place: ReturnType<typeof usePlace>; onPick?: () => void }) {
  const [done] = useDonePages()
  const row = (l: LessonEntry) => {
    const here = place.lesson === l.id
    return (
      <li key={l.id}>
        <Link
          to={lessonLink(section, l.id)}
          onClick={onPick}
          aria-current={here ? 'location' : undefined}
          className={`-ml-[1.5px] flex items-baseline gap-2 border-l-[3px] py-[0.3rem] pl-3 leading-snug touch:min-h-11 touch:items-center ${
            here ? 'font-semibold text-ink' : 'border-transparent text-ink-2 hover:text-ink'
          }`}
          style={here ? { borderColor: section.color } : undefined}
        >
          <span className="flex-1">{l.title}</span>
          {done.includes(oldLessonPath(section, l.id)) && (
            <span role="img" aria-label="done" className="size-2 shrink-0 self-center rounded-[2px] bg-st-green" />
          )}
        </Link>
        {here && place.parts.length > 0 && (
          <ul className="mb-1.5">
            {place.parts.map((p) => (
              <li key={p.id}>
                <Link
                  to={lessonLink(section, p.id)}
                  onClick={onPick}
                  aria-current={place.part === p.id ? 'location' : undefined}
                  className={`flex py-[0.2rem] pl-7 text-[0.94em] leading-snug touch:min-h-11 touch:items-center ${
                    place.part === p.id ? 'font-medium text-ink' : 'text-ink-3 hover:text-ink'
                  }`}
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </li>
    )
  }
  const list = 'border-l-[1.5px] border-line'
  return (
    <>
      <ul className={list}>{section.lessons.filter((l) => !l.later).map(row)}</ul>
      {section.pause && (
        <>
          <p className="mt-4 mb-1.5 text-[0.92em] font-semibold text-ink-3">{section.pause.later}</p>
          <ul className={list}>{section.lessons.filter((l) => l.later).map(row)}</ul>
        </>
      )}
    </>
  )
}

/** Where to go from here: the trainer of this step, and the next step. */
function Onward({ section }: { section: Section }) {
  const trainer = PRACTISE.find((t) => t.section === section)
  const next = STEPS[STEPS.findIndex((s) => s === section) + 1]
  const onward = next ? { path: next.path, name: `Next: ${next.title}` } : { path: '/solve/guided', name: 'Next: solve a whole cube' }
  return (
    <div className="flex flex-wrap gap-3">
      {trainer && (
        <Link to={trainer.path} className="btn btn-primary">
          Practise: {trainer.name}
        </Link>
      )}
      <Link to={onward.path} className={`btn ${trainer ? 'btn-quiet' : 'btn-primary'}`}>
        {onward.name}
      </Link>
    </div>
  )
}

/** All lessons of one step on one page, with a list that shows where the reader is. */
export function StepPage({ step, lessons }: { step: StepKey; lessons: Record<string, ComponentType> }) {
  const section = STEPS.find((s) => s.key === step)!
  const place = usePlace()
  const [open, setOpen] = useState(false)
  const bar = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const title = section.lessons.find((l) => l.id === place.lesson)?.title
  const show = (list: readonly LessonEntry[]) =>
    list.map(({ id }) => {
      const Body = lessons[id]
      return <Body key={id} />
    })

  // The open list closes like a menu does.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onPress = (e: PointerEvent) => !bar.current?.contains(e.target as Node) && setOpen(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPress)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPress)
    }
  }, [open])

  // On a low window the list beside the text can be longer than the screen: keep the marked line in sight.
  useEffect(() => {
    const box = rail.current
    const line = box?.querySelector<HTMLElement>('[aria-current]')
    if (!box || !line) return
    const [b, l] = [box.getBoundingClientRect(), line.getBoundingClientRect()]
    if (l.top < b.top + 24) box.scrollTop -= b.top + 24 - l.top
    else if (l.bottom > b.bottom - 24) box.scrollTop += l.bottom - b.bottom + 24
  }, [place])

  return (
    <div className="step-page mx-auto max-w-[78rem] rail:grid rail:grid-cols-[minmax(0,1fr)_12.5rem] rail:gap-9">
      <div ref={bar} className="here-bar print:hidden rail:hidden">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex h-full w-full items-center justify-between gap-3 text-left text-[0.9rem]"
        >
          <span className="min-w-0 truncate">
            {title ? (
              <>
                <span className="text-ink-3">{section.title}: </span>
                <strong className="font-semibold">{title}</strong>
              </>
            ) : (
              <strong className="font-semibold">On this page</strong>
            )}
          </span>
          <span className="shrink-0 underline underline-offset-2">{open ? 'Close' : 'All parts'}</span>
        </button>
        {open && (
          <nav aria-label="On this page" className="here-list text-[0.95rem]">
            <PartList section={section} place={place} onPick={() => setOpen(false)} />
          </nav>
        )}
      </div>

      <article className="min-w-0 max-w-[62rem]">
        <header className="prose">
          <p className="flex items-center gap-2 text-[0.88rem] font-medium text-ink-3">
            <span className="size-3 rounded-[3px]" style={{ background: section.color }} />
            {section.step ? `Step ${section.step} of 4` : 'Start here'}
          </p>
          <h1 className="!mt-2 text-[2.2rem] font-bold sm:text-[2.7rem]">{section.title}</h1>
          <p className="text-[1.18rem] leading-[1.5] text-ink-2">{section.summary}</p>
        </header>

        {show(section.lessons.filter((l) => !l.later))}
        {section.pause && (
          <aside className="mt-14 rounded-xl border border-line bg-white p-5">
            <p className="text-[1.15rem] font-semibold">{section.pause.title}</p>
            <p className="mt-1.5 mb-4 max-w-[60ch] text-ink-2">{section.pause.text}</p>
            <Onward section={section} />
          </aside>
        )}
        {show(section.lessons.filter((l) => l.later))}

        <footer className="mt-14 border-t border-line pt-6">
          <Onward section={section} />
        </footer>
      </article>

      <nav aria-label="On this page" className="hidden print:!hidden rail:block">
        <div ref={rail} className="sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto pb-4 text-[0.84rem]">
          <p className="mb-2.5 text-[0.8rem] font-semibold tracking-wide text-ink-3 uppercase">On this page</p>
          <PartList section={section} place={place} />
        </div>
      </nav>
    </div>
  )
}
