import { Suspense, lazy, type ComponentType } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { Shell } from './app/Shell'
import { ABOUT, METHODS_PAGE, SHEET, TUTORIAL } from './app/curriculum'
import { cleanPath } from './app/seo'
import About from './pages/About'
import Overview from './pages/Overview'
import { Notation, ProsCons, RouxVsCfop, Terms, WhatIsRoux, WhyRoux } from './pages/basics'
import * as cmll from './pages/cmll/lessons'
import { Cases } from './pages/cmll/Cases'
import * as fb from './pages/fb/lessons'
import * as lse from './pages/lse/lessons'
import * as sb from './pages/sb/lessons'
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

/** Every page by address. The order and titles live in app/curriculum.ts, the words for search engines in app/seo.ts. */
export const PAGES: Record<string, LoadedLater> = {
  'basics/what-is-roux': WhatIsRoux,
  'basics/why-roux': WhyRoux,
  'basics/roux-vs-cfop': RouxVsCfop,
  'basics/pros-and-cons': ProsCons,
  'basics/terms': Terms,
  'basics/notation': Notation,

  'first-block/the-block': fb.TheBlock,
  'first-block/free-moves': fb.FreeMoves,
  'first-block/shapes': fb.Shapes,
  'first-block/beginner-route': fb.BeginnerRoute,
  'first-block/joining-pieces': fb.JoiningPieces,
  'first-block/frameworks': fb.Frameworks,
  'first-block/inspection': fb.Inspection,
  'first-block/practice': fb.Practice,
  'first-block/trainer': later(() => import('./pages/fb/Trainer')),

  'second-block/four-turns': sb.FourTurns,
  'second-block/r-or-wide': sb.RorWide,
  'second-block/bottom-edge': sb.BottomEdge,
  'second-block/pairs': sb.PairsOnTop,
  'second-block/route': sb.SbRoute,
  'second-block/pair-first': sb.PairFirst,
  'second-block/stuck-pieces': sb.StuckPieces,
  'second-block/lookahead': sb.Lookahead,
  'second-block/from-first-block': sb.FromFirstBlock,
  'second-block/trainer': later(() => import('./pages/sb/Trainer')),

  'cmll/the-step': cmll.TheStep,
  'cmll/reading-the-top': cmll.ReadingTheTop,
  'cmll/two-look-twist': cmll.TwoLookTwist,
  'cmll/two-look-place': cmll.TwoLookPlace,
  'cmll/recognition': cmll.Recognition,
  'cmll/memory': cmll.Memory,
  'cmll/cases': Cases,
  'cmll/trainer': later(() => import('./pages/cmll/Trainer')),

  'last-six-edges/whats-left': lse.WhatsLeft,
  'last-six-edges/turning-m': lse.TurningM,
  'last-six-edges/good-and-bad': lse.GoodAndBad,
  'last-six-edges/orienting': lse.Orienting,
  'last-six-edges/left-and-right': lse.LeftRight,
  'last-six-edges/last-four': lse.LastFour,
  'last-six-edges/joining': lse.Joining,
  'last-six-edges/eolr': lse.Eolr,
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
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
