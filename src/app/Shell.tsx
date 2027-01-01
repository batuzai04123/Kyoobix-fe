import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { useDonePages } from '../lib/donePages'
import { keepPlace, keptPlace, scrollToPart, scrollToPlace } from '../lib/scrollTo'
import { InstallApp, UpdateNotice } from './AppInstall'
import { MORE, PRACTISE, STEPS, TUTORIAL, oldLessonPath } from './curriculum'
import { feedbackLink } from './links'
import { ModeSwitch } from './ModeSwitch'
import { pageTitle } from './seo'
import { StepBadge } from './StepBadge'
import { VisitNotice } from './VisitNotice'

/** The same cube as in the browser tab: both blocks and the top corners are solved. */
function Mark() {
  return <img src="/cube.svg" alt="" width="36" height="36" className="shrink-0" />
}

function MenuLink({ to, onPick, children }: { to: string; onPick: () => void; children: ReactNode }) {
  return (
    <NavLink
      to={to}
      end
      onClick={onPick}
      className={({ isActive }) =>
        `flex items-center gap-2.5 rounded-md px-3 py-[0.36rem] text-[0.92rem] leading-snug transition-colors touch:min-h-11 ${
          isActive ? 'bg-ink font-medium text-white' : 'text-ink-2 hover:bg-white'
        }`
      }
    >
      {children}
    </NavLink>
  )
}

const MENU_BADGE = 'size-[1.15rem] rounded-[4px] text-[0.68rem]'

/** The menu: one line for each page of the course. What is inside a page is in its own "On this page" list. */
function Menu({ onPick }: { onPick: () => void }) {
  const [done] = useDonePages()
  const { pathname } = useLocation()
  const inMore = MORE.some((p) => p.path === pathname)
  const [more, setMore] = useState(inMore)
  const [at, setAt] = useState(pathname)
  if (at !== pathname) {
    setAt(pathname)
    if (inMore) setMore(true)
  }
  const title = 'mb-1 px-3 text-[0.8rem] font-semibold text-ink-3'
  return (
    <>
      <div>
        <MenuLink to="/" onPick={onPick}>
          Overview
        </MenuLink>
        <MenuLink to={TUTORIAL.path} onPick={onPick}>
          {TUTORIAL.short}
        </MenuLink>
      </div>
      <div>
        <p className={title}>Learn</p>
        {STEPS.map((s) => {
          const ready = s.lessons.filter((l) => done.includes(oldLessonPath(s, l.id))).length
          return (
            <MenuLink key={s.path} to={s.path} onPick={onPick}>
              <StepBadge section={s} className={MENU_BADGE} />
              <span className="flex-1">{s.title}</span>
              {ready > 0 && (
                <span className="text-[0.76rem] tabular-nums opacity-75" title={`${ready} of ${s.lessons.length} parts done`}>
                  {ready}/{s.lessons.length}
                </span>
              )}
            </MenuLink>
          )
        })}
      </div>
      <div>
        <p className={title}>Practise</p>
        {PRACTISE.map((p) => (
          <MenuLink key={p.path} to={p.path} onPick={onPick}>
            <StepBadge section={p.section} className={MENU_BADGE} />
            {p.name}
          </MenuLink>
        ))}
      </div>
      <div>
        <button
          type="button"
          aria-expanded={more}
          onClick={() => setMore(!more)}
          className="flex w-full items-center justify-between rounded-md px-3 py-1 text-left text-[0.8rem] font-semibold text-ink-3 hover:bg-white touch:min-h-11"
        >
          More
          <span className="font-normal underline underline-offset-2">{more ? 'Hide' : 'Show'}</span>
        </button>
        <div hidden={!more}>
          {MORE.map((p) => (
            <MenuLink key={p.path} to={p.path} onPick={onPick}>
              {p.name}
            </MenuLink>
          ))}
        </div>
      </div>
      <InstallApp />
    </>
  )
}

/** Opens a page at its top, or at the part that the link names, or where the reader was when they come back to it. */
function useScrollPlace() {
  const { key, pathname, hash } = useLocation()
  const how = useNavigationType()
  // Plain links inside a page and the first page all have the same key, so the address is part of the name.
  const name = key + pathname + hash
  const places = useRef(new Map<string, number>())
  const now = useRef<{ name: string; pathname: string } | null>(null)
  useEffect(() => {
    const note = () => now.current && places.current.set(now.current.name, window.scrollY)
    const leave = () => keepPlace(window.location.pathname + window.location.hash)
    window.addEventListener('scroll', note, { passive: true })
    window.addEventListener('pagehide', leave)
    return () => {
      window.removeEventListener('scroll', note)
      window.removeEventListener('pagehide', leave)
    }
  }, [])
  useEffect(() => {
    const was = now.current
    now.current = { name, pathname }
    if (was?.pathname !== pathname) document.querySelector('nav a[aria-current="page"]')?.scrollIntoView({ block: 'nearest' })
    const before = places.current.get(name)
    if (how === 'POP' && was && before !== undefined) return scrollToPlace(before)
    const kept = was ? null : keptPlace(pathname + hash)
    if (kept !== null) return scrollToPlace(kept)
    if (hash) return scrollToPart(hash.slice(1)) ?? undefined
    if (was && was.name !== name) window.scrollTo(0, 0)
  }, [name, pathname, hash, how])
}

export function Shell() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useScrollPlace()

  // The name that a bookmark gets.
  useEffect(() => {
    document.title = pageTitle(pathname)
  }, [pathname])

  // While the menu covers the page, only the menu scrolls.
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
    <div className="min-h-svh wide:grid wide:grid-cols-[15.5rem_minmax(0,1fr)]">
      <header className="sticky top-0 z-30 flex print:hidden h-(--bar) items-center justify-between border-b border-line bg-paper pt-[env(safe-area-inset-top)] pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] wide:hidden">
        <Link to="/" className="flex items-center gap-2.5 font-semibold">
          <Mark /> Kyoobix
        </Link>
        <button type="button" className="btn btn-quiet" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </header>

      <nav
        aria-label="Menu"
        className={`${
          open ? 'block' : 'hidden'
        } print:hidden overflow-y-auto overscroll-contain bg-paper px-3 pt-5 pb-[calc(2rem+env(safe-area-inset-bottom))] max-wide:fixed max-wide:inset-x-0 max-wide:top-(--bar) max-wide:bottom-0 max-wide:z-30 max-wide:pl-[max(0.75rem,env(safe-area-inset-left))] wide:sticky wide:top-0 wide:block wide:h-screen wide:border-r wide:border-line wide:py-6`}
      >
        <Link to="/" className="mb-5 hidden items-center gap-3 px-3 wide:flex" onClick={() => setOpen(false)}>
          <Mark />
          <span className="text-[1.05rem] leading-tight font-semibold">
            Kyoobix
            <span className="block text-[0.78rem] font-normal text-ink-3">Free Roux trainer</span>
          </span>
        </Link>
        <div className="mb-5 px-3">
          <ModeSwitch />
        </div>
        <div className="flex flex-col gap-5">
          <Menu onPick={() => setOpen(false)} />
        </div>
      </nav>

      <main className="min-w-0 print:!p-0 pt-6 pr-[max(1rem,env(safe-area-inset-right))] pb-[calc(2.5rem+env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] wide:px-8 wide:py-10 min-[100rem]:px-12">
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
