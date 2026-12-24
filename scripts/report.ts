import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { DEFAULT_VIEW, analyzeFilings } from '../src/domain/index.ts'
import { formatStoryReport } from '../src/domain/report.ts'

function localTodayIso(): string {
  const now = new Date()
  const year = String(now.getFullYear()).padStart(4, '0')
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function main(): void {
  const targetArg = process.argv[2] ?? 'src/data/filings.json'
  const filePath = resolve(process.cwd(), targetArg)

  let rawText: string
  try {
    rawText = readFileSync(filePath, 'utf8')
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error(`Could not read ${filePath}: ${message}`)
    process.exitCode = 1
    return
  }

  const result = analyzeFilings(rawText, DEFAULT_VIEW, localTodayIso())
  if (!result.ok) {
    console.error(
      `Failed to parse ${filePath} (${result.error.kind}): ${result.error.message}`,
    )
    process.exitCode = 1
    return
  }

  console.log(formatStoryReport(result.story))
}

main()
