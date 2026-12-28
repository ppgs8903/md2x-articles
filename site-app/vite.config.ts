import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  base: '/md2x-articles/',
  plugins: [
    tanstackStart({ prerender: { enabled: true, crawlLinks: true, autoStaticPathsDiscovery: true, autoSubfolderIndex: true, failOnError: true } }),
    tailwindcss(),
    viteReact(),
  ],
})
