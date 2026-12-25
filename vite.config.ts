import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative paths so the built site works from any folder (GitHub Pages etc.).
  base: './',
  plugins: [react(), tailwindcss()],
  worker: { format: 'es' },
})
