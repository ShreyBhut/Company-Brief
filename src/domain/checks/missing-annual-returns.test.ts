import { describe, expect, it } from 'vitest'
import sampleRaw from '../../data/filings.json?raw'
import { normalizeFilings } from '../normalize.ts'
import { parseFilings } from '../parse.ts'
import type { CheckContext } from '../types.ts'
import { checkMissingAnnualReturns } from './missing-annual-returns.ts'

function buildContext(rawText: string, today = '2026-12-24'): CheckContext {
  const parsed = parseFilings(rawText)
  if (!parsed.ok) throw new Error(parsed.error.message)
  return { ...normalizeFilings(parsed), today }
}

describe('checkMissingAnnualReturns', () => {
  it('lists 6 missing annual returns in the sample at today 2026-12-24', () => {
    const findings = checkMissingAnnualReturns(
      buildContext(sampleRaw, '2026-12-24'),
    )
    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      kind: 'missing_annual_returns',
      group: 'check',
      filingIds: [],
      financialYears: [
        '2018-19',
        '2019-20',
        '2020-21',
        '2021-22',
        '2023-24',
        '2024-25',
      ],
    })
    expect(findings[0]?.found).toContain('not in this file')
    expect(findings[0]?.found).not.toMatch(/did not file/i)
  })

  it('leaves out a year until after 30 November following its year end', () => {
    const onCutoff = checkMissingAnnualReturns(
      buildContext(sampleRaw, '2025-11-30'),
    )
    expect(onCutoff[0]?.financialYears).not.toContain('2024-25')
    expect(onCutoff[0]?.financialYears).toHaveLength(5)

    const dayAfterCutoff = checkMissingAnnualReturns(
      buildContext(sampleRaw, '2025-12-01'),
    )
    expect(dayAfterCutoff[0]?.financialYears).toContain('2024-25')
    expect(dayAfterCutoff[0]?.financialYears).toHaveLength(6)
  })

  it('returns empty when every accounts year has an annual return', () => {
    const payload = {
      company: 'Complete Returns Co',
      filings: [
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2022-10-15',
          financial_year: '2021-22',
          unit: 'lakhs',
          revenue: 100,
          profit: 10,
        },
        {
          id: 'AR1',
          form: 'Annual return',
          filed: '2022-11-15',
          financial_year: '2021-22',
          shareholders: 3,
        },
      ],
    }

    expect(
      checkMissingAnnualReturns(buildContext(JSON.stringify(payload))),
    ).toEqual([])
  })

  it('uses singular wording when exactly one annual return is missing', () => {
    const payload = {
      company: 'One Missing Return Co',
      filings: [
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2025-10-12',
          financial_year: '2024-25',
          unit: 'lakhs',
          revenue: 68.5,
          profit: 5.4,
        },
      ],
    }

    const findings = checkMissingAnnualReturns(
      buildContext(JSON.stringify(payload), '2026-12-24'),
    )
    expect(findings).toHaveLength(1)
    expect(findings[0]?.title).toBe('1 annual return not in this file')
    expect(findings[0]?.found).toBe(
      'Annual return for FY 2024-25 is not in this file.',
    )
    expect(findings[0]?.did).toContain('this year')
    expect(findings[0]?.verify).toContain('this year')
  })
})
