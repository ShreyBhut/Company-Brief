import { describe, expect, it } from 'vitest'
import sampleRaw from '../../data/filings.json?raw'
import { normalizeFilings } from '../normalize.ts'
import { parseFilings } from '../parse.ts'
import type { CheckContext } from '../types.ts'
import { checkMixedDateFormats } from './mixed-date-formats.ts'

function buildContext(rawText: string): CheckContext {
  const parsed = parseFilings(rawText)
  if (!parsed.ok) throw new Error(parsed.error.message)
  return { ...normalizeFilings(parsed), today: '2026-12-24' }
}

describe('checkMixedDateFormats', () => {
  it('detects mixed YYYY-MM-DD and DD/MM/YYYY formats in the sample file', () => {
    const findings = checkMixedDateFormats(buildContext(sampleRaw))
    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      kind: 'mixed_date_formats',
      group: 'handled',
      filingIds: ['S1081'],
      financialYears: ['2018-19'],
    })
    expect(findings[0]?.found).toContain('29/10/2019')
  })

  it('returns empty when only one date format is used', () => {
    const payload = {
      company: 'Consistent Dates Co',
      filings: [
        {
          id: 'D1',
          form: 'Director joined',
          filed: '01/05/2021',
          financial_year: null,
          name: 'Asha',
        },
        {
          id: 'D2',
          form: 'Director left',
          filed: '15/08/2022',
          financial_year: null,
          name: 'Asha',
        },
      ],
    }

    expect(
      checkMixedDateFormats(buildContext(JSON.stringify(payload))),
    ).toEqual([])
  })
})
