import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  generateFiveThousandFilingsJson,
  generateFortyYearsJson,
} from '../src/examples/generators.ts'

const outDir = resolve(process.cwd(), 'tests/fixtures')
mkdirSync(outDir, { recursive: true })

const files = [
  ['5000-filings.json', generateFiveThousandFilingsJson()],
  ['40-years.json', generateFortyYearsJson()],
] as const

for (const [name, content] of files) {
  const fullPath = resolve(outDir, name)
  writeFileSync(fullPath, content, 'utf8')
  const kb = (Buffer.byteLength(content, 'utf8') / 1024).toFixed(1)
  console.log(`Wrote tests/fixtures/${name} (${kb} KB)`)
}
