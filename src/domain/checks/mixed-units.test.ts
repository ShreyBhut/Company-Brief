import { describe, expect, it } from 'vitest'
import sampleRaw from '../../data/filings.json?raw'
import { normalizeFilings } from '../normalize.ts'
import { parseFilings } from '../parse.ts'
import type { CheckContext } from '../types.ts'
import { checkMixedUnits } from './mixed-units.ts'

function buildContext(rawText: string): CheckContext {
  const parsed = parseFilings(rawText)
  if (!parsed.ok) throw new Error(parsed.error.message)
  return { ...normalizeFilings(parsed), today: '2026-12-24' }
}

describe('checkMixedUnits', () => {
  it('flags mixed rupees, lakhs, and crores in the sample file', () => {
    const findings = checkMixedUnits(buildContext(sampleRaw))
    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      kind: 'mixed_units',
      group: 'handled',
    })
    expect(findings[0]?.found).toContain('rupees')
    expect(findings[0]?.found).toContain('lakhs')
    expect(findings[0]?.found).toContain('crores')
    expect(findings[0]?.financialYears).toHaveLength(8)
  })

  it('returns empty when all accounts use a single unit', () => {
    const payload = {
      company: 'Single Unit Co',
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
          id: 'A2',
          form: 'Accounts',
          filed: '2023-10-15',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 120,
          profit: 12,
        },
      ],
    }

    expect(checkMixedUnits(buildContext(JSON.stringify(payload)))).toEqual([])
  })
})
