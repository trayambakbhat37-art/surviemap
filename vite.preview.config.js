import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
// Single-file preview build (memory router, no service worker). Not needed for normal use.
export default defineConfig({ plugins: [react(), tailwindcss(), viteSingleFile()], define: { 'import.meta.env.VITE_PREVIEW': '"1"' }, build: { assetsInlineLimit: 1e8, outDir: 'dist-preview' } })
