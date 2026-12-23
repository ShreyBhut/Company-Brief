import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import sampleFilingsRaw from './filings.json?raw'

const EXPECTED_SHA256 =
  'ba2e47f2f4185975d3f34483f1397baf8e0a6db06c57d84d1baddd862dadff1c'

describe('sample filings file', () => {
  it('matches the expected SHA-256 byte-for-byte on disk', () => {
    const dir = dirname(fileURLToPath(import.meta.url))
    const bytes = readFileSync(resolve(dir, 'filings.json'))
    const hash = createHash('sha256').update(bytes).digest('hex')

    expect(hash).toBe(EXPECTED_SHA256)
  })

  it('matches the expected SHA-256 when loaded via ?raw import', () => {
    const hash = createHash('sha256')
      .update(sampleFilingsRaw, 'utf8')
      .digest('hex')

    expect(hash).toBe(EXPECTED_SHA256)
  })
})
