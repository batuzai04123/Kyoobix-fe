/**
 * Counts visits with Google Analytics, on the live site only. Before the reader
 * says yes, nothing is loaded from Google and no cookie is set.
 *
 * Moving to another page needs no code here: the "Page changes based on browser
 * history events" setting in Google Analytics counts it.
 */
import { useStored } from '../lib/storage'
import { SITE } from './seo'

/** Google's code for this site. These two are not secret: every browser that loads the tag can see them. */
const TAG = 'GTM-KC2FD7XM'
const PROPERTY = 'G-KQRY52VDV5'

export type Answer = 'yes' | 'no' | null

/** The reader's answer to "Can we count your visit?". Null means not answered yet. */
export const useVisitAnswer = () => useStored<Answer>('count-visits', null)

const onLiveSite = () => typeof window !== 'undefined' && window.location.hostname === new URL(SITE).hostname

/** Also true while developing, so that the question can be seen there. The answer then does nothing. */
export const asksAboutVisits = () => onLiveSite() || (import.meta.env.DEV && typeof window !== 'undefined')

type Page = Window & { dataLayer?: unknown[]; [off: `ga-disable-${string}`]: boolean }

let loaded = false

function start() {
  const page = window as unknown as Page
  page[`ga-disable-${PROPERTY}`] = false
  if (loaded) return
  loaded = true
  const list = (page.dataLayer ??= [])
  // Google's script only understands "arguments", not a normal list.
  const gtag: (...words: unknown[]) => void = function () {
    // oxlint-disable-next-line prefer-rest-params
    list.push(arguments)
  }
  // The reader agreed to being counted, not to advertising.
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
  gtag('js', new Date())
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtm.js?id=${TAG}`
  document.head.append(script)
}

function stop() {
  const page = window as unknown as Page
  page[`ga-disable-${PROPERTY}`] = true
  for (const name of ['_ga', `_ga_${PROPERTY.slice(2)}`]) {
    document.cookie = `${name}=; Max-Age=0; path=/; domain=${window.location.hostname}`
  }
}

/** Does what the reader answered. */
export function applyVisitAnswer(answer: Answer) {
  if (!onLiveSite()) return
  if (answer === 'yes') start()
  if (answer === 'no') stop()
}
