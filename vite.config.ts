import { readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

type VercelHeader = { key: string; value: string }
type VercelConfig = {
  headers?: Array<{ source: string; headers: VercelHeader[] }>
}

function loadVercelHeaders(): Record<string, string> {
  const raw = readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')
  const config = JSON.parse(raw) as VercelConfig
  const entries = config.headers?.flatMap((rule) => rule.headers) ?? []
  return Object.fromEntries(entries.map((header) => [header.key, header.value]))
}

function preloadLatinFonts(): Plugin {
  return {
    name: 'preload-latin-fonts',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html
        const tags = Object.keys(ctx.bundle)
          .filter(
            (name) =>
              name.endsWith('.woff2') &&
              (name.includes('inter-latin-wght') ||
                name.includes('source-serif-4-latin-wght')),
          )
          .map((href) => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'font',
              type: 'font/woff2',
              href: `/${href}`,
              crossorigin: '',
            },
            injectTo: 'head' as const,
          }))
        return { html, tags }
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), preloadLatinFonts()],
  preview: {
    headers: loadVercelHeaders(),
  },
})
