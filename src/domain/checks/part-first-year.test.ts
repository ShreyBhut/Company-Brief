import { describe, expect, it } from 'vitest'
import sampleRaw from '../../data/filings.json?raw'
import { normalizeFilings } from '../normalize.ts'
import { parseFilings } from '../parse.ts'
import type { CheckContext } from '../types.ts'
import {
  checkPartFirstYear,
  isPartFirstAccountsYear,
} from './part-first-year.ts'

function buildContext(rawText: string): CheckContext {
  const parsed = parseFilings(rawText)
  if (!parsed.ok) throw new Error(parsed.error.message)
  return { ...normalizeFilings(parsed), today: '2026-12-24' }
}

describe('checkPartFirstYear', () => {
  it('flags FY 2016-17 in the sample because incorporation was 11 Jul 2016', () => {
    const ctx = buildContext(sampleRaw)
    expect(isPartFirstAccountsYear(ctx)).toBe(true)

    const findings = checkPartFirstYear(ctx)
    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      kind: 'part_first_year',
      group: 'context',
      filingIds: ['S1001', 'S1014'],
      financialYears: ['2016-17'],
    })
    expect(findings[0]?.found).toContain('11 Jul 2016')
    expect(findings[0]?.did).toContain('first full')
  })

  it('returns empty when incorporated on 1 April of the first accounts year', () => {
    const payload = {
      company: 'Full Year Co',
      filings: [
        {
          id: 'I1',
          form: 'Incorporation',
          filed: '2020-04-01',
          financial_year: null,
          directors: ['Asha'],
          capital_inr: 100000,
        },
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2021-10-15',
          financial_year: '2020-21',
          unit: 'lakhs',
          revenue: 100,
          profit: 10,
        },
      ],
    }

    const ctx = buildContext(JSON.stringify(payload))
    expect(isPartFirstAccountsYear(ctx)).toBe(false)
    expect(checkPartFirstYear(ctx)).toEqual([])
  })

  it('returns empty when incorporation was in an earlier FY than the first accounts', () => {
    const payload = {
      company: 'Later Accounts Co',
      filings: [
        {
          id: 'I1',
          form: 'Incorporation',
          filed: '2019-08-15',
          financial_year: null,
          directors: ['Asha'],
          capital_inr: 100000,
        },
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2021-10-15',
          financial_year: '2020-21',
          unit: 'lakhs',
          revenue: 100,
          profit: 10,
        },
      ],
    }

    const ctx = buildContext(JSON.stringify(payload))
    expect(isPartFirstAccountsYear(ctx)).toBe(false)
    expect(checkPartFirstYear(ctx)).toEqual([])
  })
})
