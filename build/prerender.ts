import react from '@vitejs/plugin-react'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build, type Plugin } from 'vite'

interface Server {
  ALL_PATHS: string[]
  headFor: (path: string) => string
  renderPage: (path: string) => Promise<string>
  sitemap: () => string
  redirects: () => string
  SHARE_PICTURES: string[]
}

/**
 * Writes one HTML file per page, with its text, title and description inside,
 * so that search engines and link previews can read it without running the app.
 *
 * It also writes app.html, the same page without text. The offline copy of the
 * app uses that one file for every address.
 */
export function prerender(): Plugin {
  let out = 'dist'
  return {
    name: 'prerender',
    apply: 'build',
    configResolved(config) {
      out = resolve(config.root, config.build.outDir)
    },
    closeBundle: {
      // Before the offline copy is put together: that needs app.html.
      order: 'pre',
      sequential: true,
      async handler(error?: Error) {
        if (error) return
        const temp = resolve('node_modules/.tmp/prerender')
        await build({
          configFile: false,
          publicDir: false,
          logLevel: 'warn',
          plugins: [
            react(),
            {
              // The update notice belongs to the browser.
              name: 'no-service-worker',
              enforce: 'pre',
              resolveId: (id) => (id === 'virtual:pwa-register/react' ? '\0no-pwa' : null),
              load: (id) =>
                id === '\0no-pwa' ? 'export const useRegisterSW = () => ({ needRefresh: [false, () => {}], updateServiceWorker() {} })' : null,
            },
          ],
          build: { ssr: 'src/entry-server.tsx', outDir: temp, emptyOutDir: true },
        })
        const server = (await import(`${pathToFileURL(join(temp, 'entry-server.js')).href}?${Date.now()}`)) as Server
        // Fetch the main font at once, so that the text does not jump when it arrives.
        const font = (await readdir(join(out, 'assets'))).find((f) => /^rubik-latin-wght-normal-.*\.woff2$/.test(f))
        const files = await readdir(out)
        for (const picture of server.SHARE_PICTURES) if (!files.includes(picture)) throw new Error(`${picture} is missing from the build`)
        if (!font) throw new Error('The main font is missing from the build')
        const template = (await readFile(join(out, 'index.html'), 'utf8')).replace(
          '<!-- /head -->',
          () => `<!-- /head -->\n    <link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin />`,
        )

        const fill = (head: string, body: string) => {
          const html = template
            .replace(/<!-- head -->[\s\S]*<!-- \/head -->/, () => head)
            .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
          if (!html.includes(head) || (body && !html.includes(body))) throw new Error('index.html has lost its marks for the head or the page')
          return html
        }
        const save = async (file: string, text: string) => {
          await mkdir(dirname(join(out, file)), { recursive: true })
          await writeFile(join(out, file), text)
        }

        await save('app.html', fill('<title>Kyoobix</title>\n    <meta name="robots" content="noindex" />', ''))
        for (const path of [...server.ALL_PATHS, '/404']) {
          const body = await server.renderPage(path)
          if (body.match(/<h1/g)?.length !== 1) throw new Error(`${path} should have one main heading`)
          await save(path === '/' ? 'index.html' : `${path.slice(1)}.html`, fill(server.headFor(path), body))
        }
        await save('sitemap.xml', server.sitemap())
        await save('_redirects', server.redirects())
        this.info?.(`${server.ALL_PATHS.length} pages written as HTML`)
      },
    },
  }
}
