import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useStored } from '../lib/storage'
import { InstallApp, UpdateNotice } from './AppInstall'
import { ABOUT, METHODS_PAGE, SECTIONS, SHEET, TRAINERS, TUTORIAL, findPage, neighbours, type Section } from './curriculum'
import { feedbackLink } from './links'
import { pageTitle } from './seo'
import { VisitNotice } from './VisitNotice'

export function useDonePages() {
  return useStored<string[]>('done-pages', [])
}

/** The app's mark: the block as seen from the red side, one sticker lit. */
/** The same cube as in the browser tab: both blocks and the top corners are solved. */
function Mark() {
  return <img src="/cube.svg" alt="" width="36" height="36" className="shrink-0" />
}

function SectionNav({ section, done, onNavigate }: { section: Section; done: string[]; onNavigate: () => void }) {
  return (
    <div>
      <p className="flex items-center gap-2 px-3 text-[0.8rem] font-semibold text-ink-3">
        <span
          className="grid size-[1.15rem] place-items-center rounded-[4px] text-[0.68rem] font-bold text-white"
          style={{ background: section.color, color: section.key === 'cmll' ? 'var(--color-ink)' : undefined }}
        >
          {section.step ?? ''}
        </span>
        {section.title}
      </p>
      <ul className="mt-1.5">
        {section.pages.map((p) => (
          <li key={p.path}>
            <NavLink
              to={p.path}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-md px-3 py-[0.32rem] text-[0.9rem] leading-snug transition-colors touch:min-h-11 ${
                  isActive ? 'bg-ink font-medium text-white' : 'text-ink-2 hover:bg-white'
                }`
              }
            >
              <span className="flex-1">{p.title}</span>
              {p.kind === 'tool' && (
                <span className="rounded-[4px] border border-current px-1 text-[0.66rem] font-semibold">Tool</span>
              )}
              {done.includes(p.path) && <span aria-label="done" className="size-2 rounded-[2px] bg-st-green" />}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Big links to the trainers, for phones. */
export function TrainerLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <ul className="grid grid-cols-2 gap-2">
      {TRAINERS.map(({ path, name, section }) => (
        <li key={path} className="last:col-span-2">
          <NavLink
            to={path}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex min-h-14 items-center gap-2.5 rounded-xl border-[1.5px] px-3 py-2 leading-tight font-semibold ${
                isActive ? 'border-ink bg-ink text-white' : 'border-line bg-white'
              }`
            }
          >
            <span
              className="grid size-7 shrink-0 place-items-center rounded-[6px] text-[0.9rem] font-bold text-white"
              style={{ background: section.color, color: section.key === 'cmll' ? 'var(--color-ink)' : undefined }}
            >
              {section.step ?? ''}
            </span>
            {name}
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

export function Shell() {
  const [done] = useDonePages()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
    document.querySelector('nav a[aria-current="page"]')?.scrollIntoView({ block: 'nearest' })
  }, [pathname])

  // The name that a bookmark gets.
  useEffect(() => {
    document.title = pageTitle(pathname)
  }, [pathname])

  // While the contents cover the page, only they scroll.
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open)
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('menu-open')
    }
  }, [open])

  return (
    <div className="min-h-svh wide:grid wide:grid-cols-[17rem_minmax(0,1fr)]">
      <header className="sticky top-0 z-30 flex print:hidden h-(--bar) items-center justify-between border-b border-line bg-paper pt-[env(safe-area-inset-top)] pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] wide:hidden">
        <Link to="/" className="flex items-center gap-2.5 font-semibold">
          <Mark /> Kyoobix
        </Link>
        <button type="button" className="btn btn-quiet" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Contents'}
        </button>
      </header>

      <nav
        aria-label="Contents"
        className={`${
          open ? 'block' : 'hidden'
        } print:hidden overflow-y-auto overscroll-contain bg-paper px-3 pt-5 pb-[calc(2rem+env(safe-area-inset-bottom))] max-wide:fixed max-wide:inset-x-0 max-wide:top-(--bar) max-wide:bottom-0 max-wide:z-30 max-wide:pl-[max(0.75rem,env(safe-area-inset-left))] wide:sticky wide:top-0 wide:block wide:h-screen wide:border-r wide:border-line wide:py-7`}
      >
        <Link to="/" className="mb-7 hidden items-center gap-3 px-3 wide:flex" onClick={() => setOpen(false)}>
          <Mark />
          <span className="text-[1.05rem] leading-tight font-semibold">
            Kyoobix
            <span className="block text-[0.78rem] font-normal text-ink-3">Free Roux trainer</span>
          </span>
        </Link>
        <div className="flex flex-col gap-6">
          <div>
            {[{ path: '/', short: 'Overview' }, TUTORIAL, SHEET, METHODS_PAGE].map((p) => (
              <NavLink
                key={p.path}
                to={p.path}
                end
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center rounded-md px-3 py-[0.32rem] text-[0.9rem] touch:min-h-11 ${isActive ? 'bg-ink font-medium text-white' : 'text-ink-2 hover:bg-white'}`
                }
              >
                {p.short}
              </NavLink>
            ))}
          </div>
          <div className="wide:hidden">
            <p className="mb-2 px-3 text-[0.8rem] font-semibold text-ink-3">Trainers</p>
            <TrainerLinks onNavigate={() => setOpen(false)} />
          </div>
          {SECTIONS.map((s) => (
            <SectionNav key={s.key} section={s} done={done} onNavigate={() => setOpen(false)} />
          ))}
          <NavLink
            to={ABOUT.path}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center rounded-md px-3 py-[0.32rem] text-[0.9rem] touch:min-h-11 ${isActive ? 'bg-ink font-medium text-white' : 'text-ink-2 hover:bg-white'}`
            }
          >
            {ABOUT.title}
          </NavLink>
          <InstallApp />
        </div>
      </nav>

      <main className="min-w-0 print:!p-0 pt-6 pr-[max(1rem,env(safe-area-inset-right))] pb-[calc(2.5rem+env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] wide:px-12 wide:py-12">
        <Outlet />
        <p className="mx-auto mt-10 max-w-[62rem] text-[0.88rem] text-ink-3 print:hidden">
          Is something confusing, wrong or missing?{' '}
          <a
            href={feedbackLink(pathname)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center underline decoration-line underline-offset-3 hover:decoration-ink touch:min-h-11"
          >
            Send feedback
          </a>
        </p>
        <VisitNotice />
      </main>
      <UpdateNotice />
    </div>
  )
}

/** Standard frame for a reading page: heading, body, and the way onward. */
export function LessonPage({ path, lead, children }: { path: string; lead: ReactNode; children: ReactNode }) {
  const page = findPage(path)
  const { prev, next } = neighbours(path)
  const [done, setDone] = useDonePages()
  if (!page) return null
  const isDone = done.includes(path)
  const index = page.section.pages.findIndex((p) => p.path === path)
  return (
    <article className="mx-auto max-w-[62rem]">
      <header className="prose">
        <p className="flex items-center gap-2 text-[0.88rem] font-medium text-ink-3">
          <span className="size-3 rounded-[3px]" style={{ background: page.section.color }} />
          {page.section.step ? `Step ${page.section.step}: ` : ''}
          {page.section.title}
          {page.section.pages.length > 1 && `, part ${index + 1} of ${page.section.pages.length}`}
        </p>
        <h1 className="!mt-3 text-[2rem] font-bold sm:text-[2.5rem] wide:text-[3rem]">{page.title}</h1>
        <p className="text-[1.18rem] leading-[1.5] text-ink-2">{lead}</p>
      </header>

      <div className="prose mt-8 [&>figure]:max-w-none">{children}</div>

      <footer className="mt-14 flex flex-wrap items-center gap-3 border-t border-line pt-6">
                  <button
            type="button"
            className="btn btn-quiet"
            aria-pressed={isDone}
            onClick={() => setDone(isDone ? done.filter((p) => p !== path) : [...done, path])}
          >
            <span className={`size-3 rounded-[3px] ${isDone ? 'bg-st-green' : 'bg-masked'}`} />
            {isDone ? 'Marked as done' : 'Mark as done'}
          </button>
        <span className="flex-1" />
        {prev && (
          <Link to={prev.path} className="btn btn-quiet">
            Back: {prev.title}
          </Link>
        )}
        {next && (
          <Link to={next.path} className="btn btn-primary">
            Next: {next.title}
          </Link>
        )}
      </footer>
    </article>
  )
}
