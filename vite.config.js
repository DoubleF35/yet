import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// La base: '/' per yetcommunity.it, '/prova/' per la versione di prova. La
// decide VITE_BASE, che il workflow imposta; in locale resta '/'.
const BASE = process.env.VITE_BASE || '/'

export default defineConfig({
  plugins: [react()],
  base: BASE,
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
  },
  server: {
    port: 5173,
    host: true,
  },
})
