import { readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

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

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  preview: {
    headers: loadVercelHeaders(),
  },
})
