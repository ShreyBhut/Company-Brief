import { describe, expect, it } from 'vitest'
import sampleRaw from '../../data/filings.json?raw'
import { normalizeFilings } from '../normalize.ts'
import { parseFilings } from '../parse.ts'
import type { CheckContext } from '../types.ts'
import { checkRevisedAccounts } from './revised-accounts.ts'

function buildContext(rawText: string): CheckContext {
  const parsed = parseFilings(rawText)
  if (!parsed.ok) throw new Error(parsed.error.message)
  return { ...normalizeFilings(parsed), today: '2026-12-24' }
}

describe('checkRevisedAccounts', () => {
  it('detects the FY 2021-22 revision in the sample and reports revenue +₹10 L, profit −₹1.7 L', () => {
    const findings = checkRevisedAccounts(buildContext(sampleRaw))
    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      kind: 'revised_accounts',
      group: 'handled',
      filingIds: ['S1166', 'S1171'],
      financialYears: ['2021-22'],
    })
    expect(findings[0]?.found).toContain('+₹10 L')
    expect(findings[0]?.found).toContain('−₹1.7 L')
    expect(findings[0]?.did).toContain('S1171')
    expect(findings[0]?.did).toContain('S1166')
  })

  it('returns empty when every financial year has at most one accounts filing', () => {
    const payload = {
      company: 'No Revision Co',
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
      ],
    }

    expect(checkRevisedAccounts(buildContext(JSON.stringify(payload)))).toEqual(
      [],
    )
  })
})
