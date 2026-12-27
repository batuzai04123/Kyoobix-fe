import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { build, defineConfig, type Plugin } from 'vite'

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

// https://vite.dev/config/
export default defineConfig({
  // Relative paths so the built site works from any folder (GitHub Pages etc.).
  base: './',
  plugins: [react(), tailwindcss(), cubingWorker()],
  worker: { format: 'es' },
})
