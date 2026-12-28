import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { applyVisitAnswer, asksAboutVisits, useVisitAnswer } from './analytics'
import { ABOUT } from './curriculum'

/** Asks once if visits may be counted. It stays at the bottom of the screen, and below the text at the end of a page. */
export function VisitNotice() {
  const [answer, setAnswer] = useVisitAnswer()
  useEffect(() => applyVisitAnswer(answer), [answer])
  if (answer || !asksAboutVisits()) return null
  return (
    <section
      aria-label="Counting visits"
      className="sticky bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-20 mx-auto mt-8 flex max-w-[34rem] flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border-[1.5px] border-ink bg-white p-3 text-[0.9rem] leading-snug shadow-lg"
    >
      <p className="min-w-[13rem] flex-1">
        <strong>Can we count your visit?</strong> We use Google Analytics to see which pages people use. It saves cookies.{' '}
        <Link to={ABOUT.path} className="underline">
          Read more
        </Link>
      </p>
      <span className="flex gap-2">
        <button type="button" className="btn" onClick={() => setAnswer('no')}>
          No
        </button>
        <button type="button" className="btn" onClick={() => setAnswer('yes')}>
          Yes
        </button>
      </span>
    </section>
  )
}

/** The same question on the About page, where the answer can be changed. */
export function VisitChoice() {
  const [answer, setAnswer] = useVisitAnswer()
  if (!asksAboutVisits()) return null
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="font-semibold">Count my visits</span>
      <span className="seg" role="group" aria-label="Count my visits">
        <button type="button" aria-pressed={answer === 'yes'} onClick={() => setAnswer('yes')}>
          Yes
        </button>
        <button type="button" aria-pressed={answer === 'no'} onClick={() => setAnswer('no')}>
          No
        </button>
      </span>
    </div>
  )
}
