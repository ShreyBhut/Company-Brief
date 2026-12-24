import { describe, expect, it } from 'vitest'
import sampleRaw from '../data/filings.json?raw'
import { normalizeFilings } from './normalize.ts'
import { parseFilings } from './parse.ts'
import type { ParseSuccess } from './types.ts'

function parseOk(rawText: string): ParseSuccess {
  const parsed = parseFilings(rawText)
  expect(parsed.ok).toBe(true)
  if (!parsed.ok) throw new Error(parsed.error.message)
  return parsed
}

describe('normalizeFilings on the sample file', () => {
  it('deduplicates S1081 while retaining mixed date formats and mixed units', () => {
    const ctx = normalizeFilings(parseOk(sampleRaw))

    expect(ctx.totalRecords).toBe(19)
    expect(ctx.filings).toHaveLength(18)
    expect(ctx.duplicateGroups).toHaveLength(1)
    expect(ctx.duplicateGroups[0]?.id).toBe('S1081')
    expect(ctx.duplicateGroups[0]?.dropped).toHaveLength(1)
    expect(ctx.sameIdConflicts).toHaveLength(0)

    expect(ctx.dateFormatsSeen).toEqual(expect.arrayContaining(['iso', 'dmy']))
    expect(ctx.unitsSeen).toEqual(
      expect.arrayContaining(['rupees', 'lakhs', 'crores']),
    )

    expect(ctx.accountsYears).toEqual([
      '2016-17',
      '2017-18',
      '2018-19',
      '2019-20',
      '2021-22',
      '2022-23',
      '2023-24',
      '2024-25',
    ])

    expect(ctx.allFinancialYears).toEqual([
      '2016-17',
      '2017-18',
      '2018-19',
      '2019-20',
      '2020-21',
      '2021-22',
      '2022-23',
      '2023-24',
      '2024-25',
    ])

    const revisedYear = ctx.accountsByYear.get('2021-22')
    expect(revisedYear?.active.id).toBe('S1171')
    expect(revisedYear?.superseded.map((f) => f.id)).toEqual(['S1166'])
  })
})

describe('normalizeFilings traps', () => {
  it('keeps both records on same ID with different values as a conflict', () => {
    const payload = {
      company: 'Conflict Co',
      filings: [
        {
          id: 'C100',
          form: 'Director joined',
          filed: '2021-06-01',
          financial_year: null,
          name: 'Ravi Kumar',
        },
        {
          id: 'C100',
          form: 'Director joined',
          filed: '2021-06-01',
          financial_year: null,
          name: 'Sita Verma',
        },
      ],
    }

    const ctx = normalizeFilings(parseOk(JSON.stringify(payload)))
    expect(ctx.duplicateGroups).toHaveLength(0)
    expect(ctx.sameIdConflicts).toHaveLength(1)
    expect(ctx.sameIdConflicts[0]?.id).toBe('C100')
    expect(ctx.filings).toHaveLength(2)
  })

  it('treats records identical after trimming whitespace and normalizing date format as duplicates', () => {
    const payload = {
      company: 'Whitespace Co',
      filings: [
        {
          id: 'D1',
          form: 'Director joined',
          filed: '05/04/2021',
          financial_year: null,
          name: '  Meera   Joshi ',
        },
        {
          id: 'D1',
          form: 'Director joined',
          filed: '2021-04-05',
          financial_year: null,
          name: 'Meera Joshi',
        },
      ],
    }

    const ctx = normalizeFilings(parseOk(JSON.stringify(payload)))
    expect(ctx.filings).toHaveLength(1)
    expect(ctx.duplicateGroups).toHaveLength(1)
    expect(ctx.sameIdConflicts).toHaveLength(0)
  })

  it('handles empty filings list cleanly', () => {
    const payload = { company: 'Empty Co', filings: [] }
    const ctx = normalizeFilings(parseOk(JSON.stringify(payload)))

    expect(ctx.filings).toHaveLength(0)
    expect(ctx.allFinancialYears).toEqual([])
    expect(ctx.accountsYears).toEqual([])
    expect(ctx.incorporation).toBeNull()
  })

  it('does not mutate raw input objects', () => {
    const rawItem = Object.freeze({
      id: 'R1',
      form: 'Accounts',
      filed: '29/10/2019',
      financial_year: '2018-19',
      unit: 'lakhs',
      revenue: 100,
      profit: 10,
    })
    const parsed = parseOk(
      JSON.stringify({ company: 'Frozen Co', filings: [rawItem] }),
    )
    Object.freeze(parsed.filings[0]?.raw)
    const ctx = normalizeFilings(parsed)
    expect(ctx.filings[0]?.raw).toBe(parsed.filings[0]?.raw)
  })
})
