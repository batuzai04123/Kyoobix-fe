import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { AppRoutes, preload } from './App'

export { ALL_PATHS, SHARE_PICTURES, headFor, redirects, sitemap } from './app/seo'

// Pages with a solver start it in the background. Nobody waits for its answer here, so an empty one will do.
globalThis.Worker ??= class {
  postMessage() {}
} as unknown as typeof Worker

/** The HTML of one page, made while the site is built. */
export async function renderPage(path: string): Promise<string> {
  await preload(path)
  return renderToString(
    <StaticRouter location={path}>
      <AppRoutes />
    </StaticRouter>,
  )
}
