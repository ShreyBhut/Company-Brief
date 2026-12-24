import { describe, expect, it } from 'vitest'
import sampleRaw from '../../data/filings.json?raw'
import { normalizeFilings } from '../normalize.ts'
import { parseFilings } from '../parse.ts'
import type { CheckContext } from '../types.ts'
import { checkUnitMistake, detectUnitMistakes } from './unit-mistake.ts'

function buildContext(rawText: string): CheckContext {
  const parsed = parseFilings(rawText)
  if (!parsed.ok) throw new Error(parsed.error.message)
  return { ...normalizeFilings(parsed), today: '2026-12-24' }
}

describe('checkUnitMistake', () => {
  it('flags FY 2023-24 in the sample and suggests crores', () => {
    const ctx = buildContext(sampleRaw)
    const detected = detectUnitMistakes(ctx)
    expect(detected.size).toBe(1)
    expect(detected.get('2023-24')).toMatchObject({
      financialYear: '2023-24',
      filingId: 'S1239',
      filedUnit: 'lakhs',
      suggestedUnit: 'crores',
      suggestedRevenueRupees: 89_100_000,
      suggestedProfitRupees: 7_700_000,
    })

    const findings = checkUnitMistake(ctx)
    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      kind: 'unit_mistake',
      group: 'check',
      filingIds: ['S1239'],
      financialYears: ['2023-24'],
    })
    expect(findings[0]?.found).toContain('₹8.91 L')
    expect(findings[0]?.found).toContain('about 72×')
    expect(findings[0]?.found).not.toContain('over 72×')
    expect(findings[0]?.did).toContain('₹8.91 Cr')
  })

  it('does not wrongly flag neighbouring years distorted by a large outlier', () => {
    const payload = {
      company: 'Neighbour Trap Co',
      filings: [
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2020-10-15',
          financial_year: '2019-20',
          unit: 'lakhs',
          revenue: 10,
          profit: 1,
        },
        {
          id: 'A2',
          form: 'Accounts',
          filed: '2021-10-15',
          financial_year: '2020-21',
          unit: 'crores',
          revenue: 100,
          profit: 10,
        },
        {
          id: 'A3',
          form: 'Accounts',
          filed: '2022-10-15',
          financial_year: '2021-22',
          unit: 'lakhs',
          revenue: 12,
          profit: 1.2,
        },
        {
          id: 'A4',
          form: 'Accounts',
          filed: '2023-10-15',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 14,
          profit: 1.4,
        },
      ],
    }

    // Without one-outlier-at-a-time removal, 2019-20 (500x) and 2022-23 (357x) look distorted too.
    const findings = checkUnitMistake(buildContext(JSON.stringify(payload)))
    expect(findings).toHaveLength(1)
    expect(findings[0]?.financialYears).toEqual(['2020-21'])
    expect(findings[0]?.filingIds).toEqual(['A2'])
  })

  it('flags only the third year for an upward outlier (10, 20, 4000, 80, 160 lakhs)', () => {
    const payload = {
      company: 'Upward Outlier Co',
      filings: [
        {
          id: 'U1',
          form: 'Accounts',
          filed: '2020-10-15',
          financial_year: '2019-20',
          unit: 'lakhs',
          revenue: 10,
          profit: 1,
        },
        {
          id: 'U2',
          form: 'Accounts',
          filed: '2021-10-15',
          financial_year: '2020-21',
          unit: 'lakhs',
          revenue: 20,
          profit: 2,
        },
        {
          id: 'U3',
          form: 'Accounts',
          filed: '2022-10-15',
          financial_year: '2021-22',
          unit: 'lakhs',
          revenue: 4000,
          profit: 400,
        },
        {
          id: 'U4',
          form: 'Accounts',
          filed: '2023-10-15',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 80,
          profit: 8,
        },
        {
          id: 'U5',
          form: 'Accounts',
          filed: '2024-10-15',
          financial_year: '2023-24',
          unit: 'lakhs',
          revenue: 160,
          profit: 16,
        },
      ],
    }

    const findings = checkUnitMistake(buildContext(JSON.stringify(payload)))
    expect(findings).toHaveLength(1)
    expect(findings[0]?.financialYears).toEqual(['2021-22'])
    expect(findings[0]?.filingIds).toEqual(['U3'])
  })

  it('flags only the one bad value when only three years exist', () => {
    const payload = {
      company: 'Three Year Trap Co',
      filings: [
        {
          id: 'T1',
          form: 'Accounts',
          filed: '2021-10-15',
          financial_year: '2020-21',
          unit: 'lakhs',
          revenue: 10,
          profit: 1,
        },
        {
          id: 'T2',
          form: 'Accounts',
          filed: '2022-10-15',
          financial_year: '2021-22',
          unit: 'crores',
          revenue: 10,
          profit: 1,
        },
        {
          id: 'T3',
          form: 'Accounts',
          filed: '2023-10-15',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 12,
          profit: 1.2,
        },
      ],
    }

    const ctx = buildContext(JSON.stringify(payload))
    const detected = detectUnitMistakes(ctx)
    expect([...detected.keys()]).toEqual(['2021-22'])
    expect(detected.get('2021-22')?.suggestedUnit).toBe('lakhs')

    const findings = checkUnitMistake(ctx)
    expect(findings).toHaveLength(1)
    expect(findings[0]?.financialYears).toEqual(['2021-22'])
  })

  it('flags without a suggestion when no other unit brings revenue within 3x', () => {
    const payload = {
      company: 'No Suggestion Co',
      filings: [
        {
          id: 'N1',
          form: 'Accounts',
          filed: '2021-10-15',
          financial_year: '2020-21',
          unit: 'lakhs',
          revenue: 10,
          profit: 1,
        },
        {
          id: 'N2',
          form: 'Accounts',
          filed: '2022-10-15',
          financial_year: '2021-22',
          unit: 'rupees',
          revenue: 1,
          profit: 0,
        },
        {
          id: 'N3',
          form: 'Accounts',
          filed: '2023-10-15',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 12,
          profit: 1.2,
        },
      ],
    }

    const ctx = buildContext(JSON.stringify(payload))
    const detected = detectUnitMistakes(ctx)
    expect(detected.get('2021-22')?.suggestedUnit).toBeNull()
    const findings = checkUnitMistake(ctx)
    expect(findings).toHaveLength(1)
    expect(findings[0]?.did).toMatch(/no single alternative unit/i)
  })

  it('skips years with zero or negative revenue', () => {
    const payload = {
      company: 'Zero Revenue Co',
      filings: [
        {
          id: 'Z1',
          form: 'Accounts',
          filed: '2021-10-15',
          financial_year: '2020-21',
          unit: 'lakhs',
          revenue: 0,
          profit: -2,
        },
        {
          id: 'Z2',
          form: 'Accounts',
          filed: '2022-10-15',
          financial_year: '2021-22',
          unit: 'lakhs',
          revenue: 10,
          profit: 1,
        },
        {
          id: 'Z3',
          form: 'Accounts',
          filed: '2023-10-15',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 12,
          profit: 1.5,
        },
      ],
    }

    expect(checkUnitMistake(buildContext(JSON.stringify(payload)))).toEqual([])
  })
})
