import { describe, expect, it } from 'vitest'
import {
  DEFAULT_VIEW,
  MAX_FILE_BYTES,
  analyzeFilings,
} from '../domain/index.ts'
import {
  generateFiveThousandFilingsJson,
  generateFortyYearsJson,
} from './generators.ts'

describe('generated large examples', () => {
  it('builds a valid 5,000-filing JSON under 5 MB', () => {
    const json = generateFiveThousandFilingsJson()
    expect(new TextEncoder().encode(json).byteLength).toBeLessThan(
      MAX_FILE_BYTES,
    )

    const result = analyzeFilings(json, DEFAULT_VIEW, '2026-12-25')
    expect(result.ok).toBe(true)
    if (!result.ok) return

    expect(result.story.totalRecords).toBe(5000)
    expect(result.story.invalidFilings).toHaveLength(0)
    expect(result.story.years).toHaveLength(9)
    expect(result.story.findings.some((f) => f.kind === 'unit_mistake')).toBe(
      true,
    )
    expect(
      result.story.findings.some((f) => f.kind === 'duplicate_filing'),
    ).toBe(true)
  })

  it('builds a valid 40-year JSON under 5 MB with gaps, revision, loss, and a unit mistake', () => {
    const json = generateFortyYearsJson()
    expect(new TextEncoder().encode(json).byteLength).toBeLessThan(
      MAX_FILE_BYTES,
    )

    const result = analyzeFilings(json, DEFAULT_VIEW, '2026-12-25')
    expect(result.ok).toBe(true)
    if (!result.ok) return

    expect(result.story.years).toHaveLength(40)
    expect(result.story.invalidFilings).toHaveLength(0)
    expect(
      result.story.findings.some((f) => f.kind === 'missing_accounts'),
    ).toBe(true)
    expect(
      result.story.findings.some((f) => f.kind === 'revised_accounts'),
    ).toBe(true)
    expect(result.story.findings.some((f) => f.kind === 'unit_mistake')).toBe(
      true,
    )
  })
})
