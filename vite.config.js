import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Writes sw.js at build time so every app file is cached on the first visit
const offline = () => ({
  name: 'offline-sw',
  apply: 'build',
  generateBundle(_, bundle) {
    const files = ['/', ...Object.keys(bundle).filter(f => f !== 'index.html').map(f => '/' + f)]
    const source = `const CACHE = 'surviemap-${Date.now()}', FILES = ${JSON.stringify(files)}
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request.mode === 'navigate' ? '/' : e.request, { ignoreVary: true })))
})`
    this.emitFile({ type: 'asset', fileName: 'sw.js', source })
  },
})

export default defineConfig({ plugins: [react(), tailwindcss(), offline()] })
