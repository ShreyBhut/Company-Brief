import { describe, expect, it } from 'vitest'
import sampleRaw from '../../data/filings.json?raw'
import { normalizeFilings } from '../normalize.ts'
import { parseFilings } from '../parse.ts'
import type { CheckContext } from '../types.ts'
import { checkUnreadableAccounts } from './unreadable-accounts.ts'

function buildContext(rawText: string): CheckContext {
  const parsed = parseFilings(rawText)
  if (!parsed.ok) throw new Error(parsed.error.message)
  return { ...normalizeFilings(parsed), today: '2026-12-24' }
}

describe('checkUnreadableAccounts', () => {
  it('returns empty for the sample file', () => {
    expect(checkUnreadableAccounts(buildContext(sampleRaw))).toEqual([])
  })

  it('adds a check finding for an Accounts filing with unreadable unit, revenue, or profit', () => {
    const payload = {
      company: 'Bad Unit Co',
      filings: [
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2022-10-15',
          financial_year: '2021-22',
          unit: 'millions',
          revenue: 'ten',
          profit: 5,
        },
      ],
    }

    const findings = checkUnreadableAccounts(
      buildContext(JSON.stringify(payload)),
    )
    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      kind: 'unreadable_accounts_figures',
      group: 'check',
      filingIds: ['A1'],
      financialYears: ['2021-22'],
    })
    expect(findings[0]?.found).toContain(
      'the unit ("millions") is not recognised',
    )
    expect(findings[0]?.found).toContain('the revenue is not a number ("ten")')
    expect(findings[0]?.did).toMatch(/left its figures out/i)
  })
})
