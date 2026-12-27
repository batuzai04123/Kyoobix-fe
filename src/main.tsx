import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import { AppRoutes, preload } from './App.tsx'

/** Addresses used to look like "/#/cmll/trainer". Bookmarks and shared links from then keep working. */
const oldAddress = () => (window.location.hash.startsWith('#/') ? window.location.hash.slice(1) : null)
const moved = oldAddress()
if (moved) window.history.replaceState(null, '', moved)
window.addEventListener('hashchange', () => {
  const path = oldAddress()
  if (path) window.location.replace(path)
})

// The page is already on screen as plain HTML. Its code is loaded first, so that
// React can replace it in one step, without showing "Loading..." in between.
void preload(window.location.pathname)
  .catch(() => {})
  .then(() =>
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </StrictMode>,
    ),
  )
