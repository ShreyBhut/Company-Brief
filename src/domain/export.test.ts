import { describe, expect, it } from 'vitest'
import sampleRaw from '../data/filings.json?raw'
import {
  analyzeFilings,
  buildCleanedExport,
  formatCleanedExportJson,
} from './index.ts'

const FIXED_TODAY = '2026-12-24'

describe('buildCleanedExport', () => {
  it('includes the active view and keeps filed values beside every likely value', () => {
    const likelyRes = analyzeFilings(sampleRaw, 'likely', FIXED_TODAY)
    expect(likelyRes.ok).toBe(true)
    if (!likelyRes.ok) throw new Error(likelyRes.error.message)

    const exported = buildCleanedExport(likelyRes.story) as {
      company: string
      view: string
      years: Array<{
        financial_year: string
        accounts: Record<string, unknown> | null
      }>
      findings: Array<{ id: string; group: string }>
      cleaned_filings: Array<Record<string, unknown>>
    }

    expect(exported.company).toBe('Tarangini Packaging Private Limited')
    expect(exported.view).toBe('likely')
    expect(exported.findings).toHaveLength(10)
    expect(exported.findings.every((f) => f.id.startsWith('finding-'))).toBe(
      true,
    )

    const fy2023 = exported.years.find((y) => y.financial_year === '2023-24')
    expect(fy2023?.accounts).toMatchObject({
      is_likely_adjusted: true,
      revenue_rupees: 89_100_000,
      revenue_display: '₹8.91 Cr',
      filed_revenue_rupees: 891_000,
      filed_revenue_display: '₹8.91 L',
      profit_rupees: 7_700_000,
      profit_display: '₹77 L',
      filed_profit_rupees: 77_000,
      filed_profit_display: '₹77,000',
    })

    const filingS1239 = exported.cleaned_filings.find((f) => f.id === 'S1239')
    expect(filingS1239).toMatchObject({
      filed_unit: 'lakhs',
      filed_revenue_rupees: 891_000,
      filed_profit_rupees: 77_000,
      likely_revenue_rupees: 89_100_000,
      likely_profit_rupees: 7_700_000,
    })
  })

  it('records filed view accurately when exported in As filed mode', () => {
    const filedRes = analyzeFilings(sampleRaw, 'filed', FIXED_TODAY)
    expect(filedRes.ok).toBe(true)
    if (!filedRes.ok) throw new Error(filedRes.error.message)

    const jsonText = formatCleanedExportJson(filedRes.story)
    const parsed = JSON.parse(jsonText) as {
      view: string
      years: Array<{
        financial_year: string
        accounts: Record<string, unknown> | null
      }>
    }

    expect(parsed.view).toBe('filed')
    const fy2023 = parsed.years.find((y) => y.financial_year === '2023-24')
    expect(fy2023?.accounts).toMatchObject({
      is_likely_adjusted: false,
      revenue_rupees: 891_000,
      filed_revenue_rupees: 891_000,
    })
  })
})
