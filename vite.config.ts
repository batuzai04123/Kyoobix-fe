import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { build, defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { prerender } from './build/prerender.ts'

/**
 * cubing.js makes full-cube scrambles in a web worker, and looks for that
 * worker next to its own code as "search-worker-entry.js". A normal build
 * renames the file and mixes it with the app's main file, which cannot run in
 * a worker. So the worker is built on its own and added under that name.
 */
function cubingWorker(): Plugin {
  return {
    name: 'cubing-worker',
    apply: 'build',
    async generateBundle() {
      const result = await build({
        configFile: false,
        publicDir: false,
        logLevel: 'warn',
        build: {
          write: false,
          lib: {
            entry: 'node_modules/cubing/dist/lib/cubing/chunks/search-worker-entry.js',
            formats: ['es'],
            fileName: 'search-worker-entry',
          },
          rolldownOptions: {
            output: { entryFileNames: 'search-worker-entry.js', chunkFileNames: 'search-worker/[name]-[hash].js' },
          },
        },
      })
      for (const { output } of [result].flat() as { output: { type: string; fileName: string; code?: string }[] }[]) {
        for (const file of output) {
          if (file.type === 'chunk') this.emitFile({ type: 'asset', fileName: `assets/${file.fileName}`, source: file.code ?? '' })
        }
      }
    },
  }
}

/** Makes the app installable, and keeps a copy of it on the device so that it works without internet. */
const pwa = VitePWA({
  // The app asks before it switches to a new version: see UpdateNotice.
  registerType: 'prompt',
  injectRegister: false,
  manifest: {
    name: 'Kyoobix: Roux Trainer',
    short_name: 'Kyoobix',
    description: 'Learn the Roux method step by step, on a cube that you can turn.',
    lang: 'en',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#eceef1',
    theme_color: '#eceef1',
    categories: ['education', 'games'],
    // Shown when the app's icon is held down.
    shortcuts: [
      { name: 'First Block trainer', short_name: 'First Block', url: '/first-block/trainer' },
      { name: 'Second Block trainer', short_name: 'Second Block', url: '/second-block/trainer' },
      { name: 'Corner trainer (CMLL)', short_name: 'CMLL', url: '/cmll/trainer' },
      { name: 'Last Six Edges trainer', short_name: 'Last Six Edges', url: '/last-six-edges/trainer' },
      { name: 'Guided solve', short_name: 'Full solve', url: '/solve/guided' },
    ],
    icons: [
      { src: 'cube-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'cube-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'cube-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    // Works offline from the first visit on, not only from the second.
    clientsClaim: true,
    globPatterns: ['app.html', '**/*.{js,css,woff2,svg,png}'],
    // One page without text stands in for every address. The HTML files with text are for first visits and search engines.
    navigateFallback: '/app.html',
    navigateFallbackDenylist: [/^\/cdn-cgi\//, /\.\w+$/],
    importScripts: ['/sw-upgrade.js'],
    // Parts of cubing.js for other puzzles, and letters this app does not use. They still load when online.
    globIgnores: [
      'share-*.png',
      'pictures/**',
      'sw-upgrade.js',
      '**/{twips*,*4x4x4*,*megaminx*,*kilominx*,*master_tetraminx*,*fto*,*unofficial*,*side-events*}',
      '**/*-{cyrillic,cyrillic-ext,greek,vietnamese,arabic,hebrew}-*.woff2',
    ],
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), cubingWorker(), prerender(), pwa],
  worker: { format: 'es' },
})
