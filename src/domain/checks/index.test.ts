import { describe, expect, it } from 'vitest'
import sampleRaw from '../../data/filings.json?raw'
import { normalizeFilings } from '../normalize.ts'
import { parseFilings } from '../parse.ts'
import { runChecks } from './index.ts'

describe('runChecks', () => {
  it('produces exactly 10 findings (4 check, 4 handled, 2 context) for the sample at 2026-12-24', () => {
    const parsed = parseFilings(sampleRaw)
    if (!parsed.ok) throw new Error(parsed.error.message)
    const context = normalizeFilings(parsed)

    const findings = runChecks(context, '2026-12-24')
    expect(findings).toHaveLength(10)

    const checks = findings.filter((f) => f.group === 'check')
    const handled = findings.filter((f) => f.group === 'handled')
    const contextFindings = findings.filter((f) => f.group === 'context')

    expect(checks).toHaveLength(4)
    expect(handled).toHaveLength(4)
    expect(contextFindings).toHaveLength(2)

    expect(checks.map((f) => f.kind)).toEqual([
      'unit_mistake',
      'loan_repayment_before_registration',
      'missing_accounts',
      'missing_annual_returns',
    ])
    expect(handled.map((f) => f.kind)).toEqual([
      'duplicate_filing',
      'mixed_date_formats',
      'mixed_units',
      'revised_accounts',
    ])
    expect(contextFindings.map((f) => f.kind)).toEqual([
      'late_accounts',
      'part_first_year',
    ])
  })
})
