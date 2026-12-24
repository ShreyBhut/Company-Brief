import { describe, expect, it } from 'vitest'
import sampleRaw from '../../data/filings.json?raw'
import { normalizeFilings } from '../normalize.ts'
import { parseFilings } from '../parse.ts'
import type { CheckContext } from '../types.ts'
import { checkMissingAccounts } from './missing-accounts.ts'

function buildContext(rawText: string): CheckContext {
  const parsed = parseFilings(rawText)
  if (!parsed.ok) throw new Error(parsed.error.message)
  return { ...normalizeFilings(parsed), today: '2026-12-24' }
}

describe('checkMissingAccounts', () => {
  it('flags FY 2020-21 in the sample and says No accounts in this file', () => {
    const findings = checkMissingAccounts(buildContext(sampleRaw))
    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      kind: 'missing_accounts',
      group: 'check',
      filingIds: [],
      financialYears: ['2020-21'],
    })
    expect(findings[0]?.found).toContain('No accounts in this file')
  })

  it('never reports a year with unreadable accounts figures as missing accounts', () => {
    const payload = {
      company: 'Unreadable Accounts Co',
      filings: [
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2021-10-15',
          financial_year: '2020-21',
          unit: 'lakhs',
          revenue: 50,
          profit: 5,
        },
        {
          id: 'A2',
          form: 'Accounts',
          filed: '2022-10-15',
          financial_year: '2021-22',
          unit: 'millions',
          revenue: 'bad',
          profit: 10,
        },
        {
          id: 'A3',
          form: 'Accounts',
          filed: '2023-10-15',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 80,
          profit: 8,
        },
      ],
    }

    expect(checkMissingAccounts(buildContext(JSON.stringify(payload)))).toEqual(
      [],
    )
  })

  it('never flags years after the latest accounts on file', () => {
    const payload = {
      company: 'Latest Only Co',
      filings: [
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2021-10-15',
          financial_year: '2020-21',
          unit: 'lakhs',
          revenue: 50,
          profit: 5,
        },
        {
          id: 'D1',
          form: 'Director joined',
          filed: '2024-06-01',
          financial_year: null,
          name: 'Kiran Patel',
        },
      ],
    }

    expect(checkMissingAccounts(buildContext(JSON.stringify(payload)))).toEqual(
      [],
    )
  })
})
