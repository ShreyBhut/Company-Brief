import { describe, expect, it } from 'vitest'
import sampleRaw from '../data/filings.json?raw'
import banyanRaw from '../../tests/fixtures/banyan-textiles.json?raw'
import { analyzeFilings } from './index.ts'
import { formatStoryReport } from './report.ts'

describe('formatStoryReport', () => {
  it('prints the year table and all 10 findings (title, found, did) for the sample', () => {
    const res = analyzeFilings(sampleRaw, 'likely', '2026-12-24')
    if (!res.ok) throw new Error(res.error.message)

    const output = formatStoryReport(res.story)
    expect(output).toContain('Tarangini Packaging Private Limited')
    expect(output).toContain('2016-17')
    expect(output).toContain('2020-21')
    expect(output).toContain('no accounts')
    expect(output).toContain('2021-22 (revised)')
    expect(output).toContain('2023-24 (likely)')
    expect(output).toContain('₹8.91 Cr (filed ₹8.91 L)')
    expect(output).toContain('Findings (10)')
    expect(output).toContain('Title:')
    expect(output).toContain('Found:')
    expect(output).toContain('Did:')

    for (const finding of res.story.findings) {
      expect(output).toContain(`Title: ${finding.title}`)
      expect(output).toContain(`Found: ${finding.found}`)
      expect(output).toContain(`Did: ${finding.did}`)
    }
  })

  it('prints invalid filings count and reasons for custom files that have them', () => {
    const res = analyzeFilings(banyanRaw, 'likely', '2026-12-24')
    if (!res.ok) throw new Error(res.error.message)

    const output = formatStoryReport(res.story)
    expect(output).toContain('Banyan Looms Private Limited')
    expect(output).toContain('Invalid records skipped (1)')
    expect(output).toContain('BT-16')
  })
})
