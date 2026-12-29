/**
 * Tells Bing and other search engines (not Google) which pages are new or
 * changed, with https://www.indexnow.org. Run it when the change is live:
 *
 *   npm run indexnow /about /basics/terms    these pages
 *   npm run indexnow all                     every page, only after a change to the whole site
 *
 * The file public/<key>.txt proves that the site is ours. The key is not a secret.
 */

import { readFileSync, readdirSync } from 'node:fs'

const SITE = 'https://kyoobix.app'
const ANSWERS = {
  200: 'The search engines have the list.',
  202: 'The search engines have the list. They still have to check the key.',
  400: 'The message has a mistake in it.',
  403: 'The key is wrong, or its file was not found.',
  422: 'The pages or the key do not belong to this site.',
  429: 'Too many messages. Wait a day.',
}

function stop(why) {
  console.error(why)
  process.exit(1)
}
async function read(path) {
  const answer = await fetch(SITE + path)
  if (!answer.ok) stop(`${SITE}${path} does not open (${answer.status}). Is the last change live already?`)
  return answer.text()
}

const wanted = process.argv.slice(2)
if (!wanted.length) stop('Which pages are new or changed? For example: npm run indexnow /about /basics/terms')

const key = readdirSync(new URL('../public', import.meta.url))
  .find((name) => /^[0-9a-f]{32}\.txt$/.test(name))
  ?.slice(0, -4)
if (!key) stop('The key file is missing in public/.')
if (readFileSync(new URL(`../public/${key}.txt`, import.meta.url), 'utf8') !== key) stop('The key file must have only the key in it.')

const [liveKey, sitemap] = await Promise.all([read(`/${key}.txt`), read('/sitemap.xml')])
if (liveKey.trim() !== key) stop('The key file on the live site is a different one.')
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
const urlList = wanted.join() === 'all' ? pages : [...new Set(wanted.map((page) => new URL(page, SITE).href))]
const unknown = urlList.filter((url) => !pages.includes(url))
if (!urlList.length || unknown.length) stop(`Not in the sitemap of the live site: ${unknown.join(', ') || 'any page'}`)

const { status } = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key, urlList }),
})
const result = `${urlList.length} ${urlList.length === 1 ? 'page' : 'pages'} sent, answer ${status}. ${ANSWERS[status] ?? ''}`
if (status !== 200 && status !== 202) stop(result)
console.log(result)
