import { Suspense, lazy, type ComponentType } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { Shell } from './app/Shell'
import { StepPage } from './app/StepPage'
import { ABOUT, METHODS_PAGE, MOVED, SHEET, TUTORIAL, type StepKey } from './app/curriculum'
import { cleanPath } from './app/seo'
import About from './pages/About'
import Overview from './pages/Overview'
import { Cases } from './pages/cmll/Cases'
import { LESSONS } from './pages/lessons'
import Methods from './pages/Methods'
import Sheet from './pages/Sheet'
import Tutorial from './pages/Tutorial'

type LoadedLater = ComponentType & { load?: () => Promise<void> }

/** A page whose code is only fetched when it is opened. After load() it is shown without a wait. */
function later(get: () => Promise<{ default: ComponentType }>): LoadedLater {
  const Waiting = lazy(get)
  let Ready: ComponentType | null = null
  const Page: LoadedLater = () => (Ready ? <Ready /> : <Waiting />)
  Page.load = async () => {
    Ready = (await get()).default
  }
  return Page
}

const step = (key: StepKey): LoadedLater => () => <StepPage step={key} lessons={LESSONS} />

/** Every page by address. The order and titles live in app/curriculum.ts, the words for search engines in app/seo.ts. */
export const PAGES: Record<string, LoadedLater> = {
  basics: step('basics'),
  'first-block': step('fb'),
  'first-block/trainer': later(() => import('./pages/fb/Trainer')),
  'second-block': step('sb'),
  'second-block/trainer': later(() => import('./pages/sb/Trainer')),
  cmll: step('cmll'),
  'cmll/cases': Cases,
  'cmll/trainer': later(() => import('./pages/cmll/Trainer')),
  'last-six-edges': step('lse'),
  'last-six-edges/trainer': later(() => import('./pages/lse/Trainer')),

  'solve/example': later(() => import('./pages/solve/Example')),
  'solve/guided': later(() => import('./pages/solve/Guided')),
  'solve/timer': later(() => import('./pages/solve/Timer')),
  'solve/reconstruct': later(() => import('./pages/solve/Reconstruct')),
}

function NotFound() {
  return (
    <div className="prose">
      <h1 className="text-[2.2rem] font-bold">This page does not exist</h1>
      <p>
        The address may be mistyped. <Link to="/">Go to the overview</Link> to find every lesson.
      </p>
    </div>
  )
}

/** Gets the code for the first page before it is drawn. */
export const preload = async (path: string) => PAGES[cleanPath(path).slice(1)]?.load?.()

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<Overview />} />
        <Route path={ABOUT.path} element={<About />} />
        <Route path={TUTORIAL.path} element={<Tutorial />} />
        <Route path={SHEET.path} element={<Sheet />} />
        <Route path={METHODS_PAGE.path} element={<Methods />} />
        {Object.entries(PAGES).map(([path, Page]) => (
          <Route
            key={path}
            path={path}
            element={
              <Suspense fallback={<p className="text-ink-3">Loading...</p>}>
                <Page key={path} />
              </Suspense>
            }
          />
        ))}
        {/* The website itself also knows the old addresses, but a saved copy of the app does not ask it. */}
        {Object.entries(MOVED).map(([from, to]) => (
          <Route key={from} path={from} element={<Navigate to={to} replace />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
