/** Opens the built app in Chrome, for the scripts that make files from its pages. */

import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = fileURLToPath(new URL('..', import.meta.url))
export const SITE = 'http://localhost:4790'

const PLACES = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
]

/** Starts the built app and gives the path of Chrome and an empty folder for its settings. */
export async function withSite(work) {
  const chrome = PLACES.find((path) => path && existsSync(path))
  if (!chrome) throw new Error('Chrome was not found. Put its path in the variable CHROME.')
  const { preview } = await import('vite')
  const server = await preview({ root: ROOT, preview: { port: 4790, strictPort: true }, logLevel: 'error' })
  const profile = await mkdtemp(join(tmpdir(), 'kyoobix-'))
  try {
    return await work({ chrome, profile })
  } finally {
    await server.close()
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
}

/** Gives a function that makes one picture file. It stops Chrome when the work is done. */
export async function withCamera({ chrome, profile }, work) {
  const child = spawn(
    chrome,
    ['--headless', `--user-data-dir=${join(profile, 'camera')}`, '--no-first-run', '--hide-scrollbars', '--remote-debugging-port=0', 'about:blank'],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  )
  const ended = new Promise((resolve) => child.once('exit', resolve))
  try {
    const address = await new Promise((resolve, reject) => {
      let text = ''
      const late = setTimeout(() => reject(new Error('Chrome did not start')), 20000)
      child.stderr.on('data', (part) => {
        text += part
        const found = text.match(/DevTools listening on (ws:\S+)/)
        if (!found) return
        clearTimeout(late)
        resolve(found[1])
      })
      child.once('error', reject)
    })
    const socket = new WebSocket(address)
    await new Promise((resolve, reject) => {
      socket.onopen = resolve
      socket.onerror = () => reject(new Error('No connection to Chrome'))
    })
    const waiting = new Map()
    let last = 0
    socket.onmessage = ({ data }) => {
      const { id, result, error } = JSON.parse(data)
      if (!waiting.has(id)) return
      const { resolve, reject } = waiting.get(id)
      waiting.delete(id)
      if (error) reject(new Error(error.message))
      else resolve(result)
    }
    const send = (method, params = {}, sessionId) =>
      new Promise((resolve, reject) => {
        waiting.set(++last, { resolve, reject })
        socket.send(JSON.stringify({ id: last, method, params, sessionId }))
      })

    /**
     * Opens a page, waits until the element "ready" is there, runs draw(options) in
     * the page, and saves the element that it returns.
     * draw cannot use anything from outside of itself. Gives the size of the picture.
     */
    const take = async ({ path, ready, width, scale, draw, options, file }) => {
      const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
      const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
      const tell = (method, params) => send(method, params, sessionId)
      const run = async (code) => {
        const { result, exceptionDetails } = await tell('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true })
        if (exceptionDetails) throw new Error(`${path}: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`)
        return result.value
      }
      await tell('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: scale, mobile: false })
      await tell('Page.navigate', { url: SITE + path })
      for (let tries = 0; !(await run(`document.readyState === 'complete' && Boolean(document.querySelector(${JSON.stringify(ready)}))`)); tries++) {
        if (tries > 150) throw new Error(`${path} is not ready`)
        await new Promise((r) => setTimeout(r, 100))
      }
      const box = await run(`(async () => {
        const card = (${draw})(${JSON.stringify(options)})
        document.body.replaceChildren(card)
        scrollTo(0, 0)
        await document.fonts.ready
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        // A whole number, so that nothing behind the card shows at the bottom.
        card.style.height = Math.ceil(card.getBoundingClientRect().height) + 'px'
        const { x, y, width, height } = card.getBoundingClientRect()
        return { x, y, width, height }
      })()`)
      const { data } = await tell('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...box, scale: 1 } })
      const bytes = Buffer.from(data, 'base64')
      await writeFile(file, bytes)
      await send('Target.closeTarget', { targetId })
      console.log(`${file}: ${Math.round(bytes.length / 1024)} kB`)
      return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
    }
    const result = await work(take)
    socket.close()
    return result
  } finally {
    child.kill()
    await ended
  }
}
