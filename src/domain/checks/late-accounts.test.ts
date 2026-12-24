import { describe, expect, it } from 'vitest'
import sampleRaw from '../../data/filings.json?raw'
import { normalizeFilings } from '../normalize.ts'
import { parseFilings } from '../parse.ts'
import type { CheckContext } from '../types.ts'
import { checkLateAccounts } from './late-accounts.ts'

function buildContext(rawText: string): CheckContext {
  const parsed = parseFilings(rawText)
  if (!parsed.ok) throw new Error(parsed.error.message)
  return { ...normalizeFilings(parsed), today: '2026-12-24' }
}

describe('checkLateAccounts', () => {
  it('flags only FY 2019-20 in the sample and includes the COVID-19 extension note', () => {
    const findings = checkLateAccounts(buildContext(sampleRaw))
    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      kind: 'late_accounts',
      group: 'context',
      filingIds: ['S1129'],
      financialYears: ['2019-20'],
    })
    expect(findings[0]?.found).toContain('12 Jan 2021')
    expect(findings[0]?.found).toContain('31 December 2020')
    expect(findings[0]?.found).toContain('COVID-19')
  })

  it('ignores revised filings after 30 November when the first filing was on time', () => {
    const payload = {
      company: 'Revised After Cutoff Co',
      filings: [
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2022-11-30',
          financial_year: '2021-22',
          unit: 'lakhs',
          revenue: 100,
          profit: 10,
        },
        {
          id: 'A2',
          form: 'Accounts',
          filed: '2023-01-10',
          financial_year: '2021-22',
          unit: 'lakhs',
          revenue: 105,
          profit: 11,
        },
      ],
    }

    expect(checkLateAccounts(buildContext(JSON.stringify(payload)))).toEqual([])
  })

  it('flags non-COVID late first accounts without adding COVID text', () => {
    const payload = {
      company: 'Late Non-Covid Co',
      filings: [
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2023-01-15',
          financial_year: '2021-22',
          unit: 'lakhs',
          revenue: 100,
          profit: 10,
        },
      ],
    }

    const findings = checkLateAccounts(buildContext(JSON.stringify(payload)))
    expect(findings).toHaveLength(1)
    expect(findings[0]?.financialYears).toEqual(['2021-22'])
    expect(findings[0]?.found).not.toContain('COVID-19')
  })
})
