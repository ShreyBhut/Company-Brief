import { describe, expect, it } from 'vitest'
import sampleRaw from '../../data/filings.json?raw'
import { normalizeFilings } from '../normalize.ts'
import { parseFilings } from '../parse.ts'
import type { CheckContext } from '../types.ts'
import { checkSafetyRules } from './safety-checks.ts'

function buildContext(rawText: string, today = '2026-12-24'): CheckContext {
  const parsed = parseFilings(rawText)
  if (!parsed.ok) throw new Error(parsed.error.message)
  return { ...normalizeFilings(parsed), today }
}

describe('checkSafetyRules', () => {
  it('finds nothing in the sample file', () => {
    expect(checkSafetyRules(buildContext(sampleRaw, '2026-12-24'))).toEqual([])
  })

  it('flags filings dated before incorporation or after today', () => {
    const payload = {
      company: 'Date Anomaly Co',
      filings: [
        {
          id: 'I1',
          form: 'Incorporation',
          filed: '2020-06-01',
          financial_year: null,
          directors: ['Asha'],
          capital_inr: 100000,
        },
        {
          id: 'D1',
          form: 'Director joined',
          filed: '2020-05-01',
          financial_year: null,
          name: 'Vikram',
        },
        {
          id: 'D2',
          form: 'Director joined',
          filed: '2027-01-15',
          financial_year: null,
          name: 'Neha',
        },
      ],
    }

    const findings = checkSafetyRules(
      buildContext(JSON.stringify(payload), '2026-12-24'),
    )
    expect(findings.map((f) => f.kind)).toEqual([
      'filed_before_incorporation',
      'filed_in_future',
    ])
    expect(findings[0]?.filingIds).toEqual(['D1'])
    expect(findings[1]?.filingIds).toEqual(['D2'])
  })

  it('flags accounts filed before the financial year ended', () => {
    const payload = {
      company: 'Early Accounts Co',
      filings: [
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2023-03-15',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 50,
          profit: 5,
        },
      ],
    }

    const findings = checkSafetyRules(buildContext(JSON.stringify(payload)))
    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      kind: 'accounts_before_year_end',
      group: 'check',
      filingIds: ['A1'],
      financialYears: ['2022-23'],
    })
  })

  it('flags a director leaving when not on board or joining twice when incorporation is known', () => {
    const payload = {
      company: 'Board Anomaly Co',
      filings: [
        {
          id: 'I1',
          form: 'Incorporation',
          filed: '2020-04-01',
          financial_year: null,
          directors: ['Asha Nair'],
          capital_inr: 100000,
        },
        {
          id: 'J1',
          form: 'Director joined',
          filed: '2021-05-01',
          financial_year: null,
          name: 'Asha Nair',
        },
        {
          id: 'L1',
          form: 'Director left',
          filed: '2021-06-01',
          financial_year: null,
          name: 'Unknown Person',
        },
      ],
    }

    const findings = checkSafetyRules(buildContext(JSON.stringify(payload)))
    expect(findings.map((f) => f.kind)).toEqual([
      'director_joined_twice',
      'director_left_not_on_board',
    ])
  })

  it('does not flag Director left when there is no Incorporation record', () => {
    const payload = {
      company: 'No Inc Co',
      filings: [
        {
          id: 'L1',
          form: 'Director left',
          filed: '2021-06-01',
          financial_year: null,
          name: 'Starting Director',
        },
      ],
    }

    expect(checkSafetyRules(buildContext(JSON.stringify(payload)))).toEqual([])
  })
})
