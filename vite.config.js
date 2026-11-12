import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import musicBridge from './server/music-bridge.js'
import pwa from './server/pwa-plugin.js'

export default defineConfig({
  // Relative asset paths: the same build runs from a web host, a sub-folder, and inside the Mac app.
  base: './',
  plugins: [react(), tailwindcss(), musicBridge(), pwa()],
})
