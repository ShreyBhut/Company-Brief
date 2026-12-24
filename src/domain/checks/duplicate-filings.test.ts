import { describe, expect, it } from 'vitest'
import sampleRaw from '../../data/filings.json?raw'
import { normalizeFilings } from '../normalize.ts'
import { parseFilings } from '../parse.ts'
import type { CheckContext } from '../types.ts'
import { checkDuplicateFilings } from './duplicate-filings.ts'

function buildContext(rawText: string): CheckContext {
  const parsed = parseFilings(rawText)
  if (!parsed.ok) throw new Error(parsed.error.message)
  return { ...normalizeFilings(parsed), today: '2026-12-24' }
}

describe('checkDuplicateFilings', () => {
  it('flags S1081 duplicate in sample as handled', () => {
    const findings = checkDuplicateFilings(buildContext(sampleRaw))
    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      kind: 'duplicate_filing',
      group: 'handled',
      filingIds: ['S1081'],
      financialYears: ['2018-19'],
    })
  })

  it('flags same ID with different values as a check conflict', () => {
    const payload = {
      company: 'Conflict Co',
      filings: [
        {
          id: 'X1',
          form: 'Director joined',
          filed: '2021-05-01',
          financial_year: null,
          name: 'Asha',
        },
        {
          id: 'X1',
          form: 'Director joined',
          filed: '2021-05-01',
          financial_year: null,
          name: 'Bala',
        },
      ],
    }

    const findings = checkDuplicateFilings(
      buildContext(JSON.stringify(payload)),
    )
    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      kind: 'same_id_conflict',
      group: 'check',
      filingIds: ['X1'],
      financialYears: ['2021-22'],
    })
    expect(findings[0]?.found).toContain('X1')
  })

  it('returns no findings when all filings are unique', () => {
    const payload = {
      company: 'Clean Co',
      filings: [
        {
          id: 'U1',
          form: 'Director joined',
          filed: '2021-05-01',
          financial_year: null,
          name: 'Asha',
        },
      ],
    }
    expect(
      checkDuplicateFilings(buildContext(JSON.stringify(payload))),
    ).toEqual([])
  })
})
