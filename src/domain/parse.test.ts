import { describe, expect, it } from 'vitest'
import sampleRaw from '../data/filings.json?raw'
import {
  MAX_FILE_BYTES,
  checkFileSize,
  formatFileSize,
  parseFilings,
} from './parse.ts'
import type { ParseFailure, ParseResult, ParseSuccess } from './types.ts'

function requireSuccess(result: ParseResult): ParseSuccess {
  expect(result.ok).toBe(true)
  if (!result.ok)
    throw new Error(`Expected parse success: ${result.error.message}`)
  return result
}

function requireFailure(result: ParseResult): ParseFailure {
  expect(result.ok).toBe(false)
  if (result.ok) throw new Error('Expected parse failure')
  return result
}

describe('parseFilings top-level validation', () => {
  it('returns empty error for blank input', () => {
    expect(parseFilings('   \n  ')).toEqual({
      ok: false,
      error: { kind: 'empty', message: 'This file is empty' },
    })
  })

  it('returns invalid_json error with parser message for broken JSON', () => {
    const result = requireFailure(parseFilings('{ "company": "Acme", '))
    expect(result.error.kind).toBe('invalid_json')
    expect(result.error.message.length).toBeGreaterThan(0)
  })

  it('returns plain-words invalid_shape error when company or filings is missing', () => {
    const missingBoth = requireFailure(parseFilings(JSON.stringify({})))
    expect(missingBoth.error.kind).toBe('invalid_shape')
    expect(missingBoth.error.message).toBe(
      'The company name and list of filings are missing.',
    )

    const result = requireFailure(parseFilings(JSON.stringify({ filings: [] })))
    expect(result.error.kind).toBe('invalid_shape')
    expect(result.error.message).toBe('The company name is missing.')
    expect(result.error.message).not.toMatch(/\bundefined\b/)
  })

  it('parses the sample file with 19 valid records and 0 invalid records', () => {
    const result = requireSuccess(parseFilings(sampleRaw))
    expect(result.company).toBe('Tarangini Packaging Private Limited')
    expect(result.note).toBe('This company and every figure are made up.')
    expect(result.totalRecords).toBe(19)
    expect(result.filings).toHaveLength(19)
    expect(result.invalidFilings).toHaveLength(0)
  })
})

describe('parseFilings record-by-record validation traps', () => {
  it('skips one invalid record among good ones without breaking the file', () => {
    const payload = {
      company: 'Test Co',
      filings: [
        {
          id: 'F1',
          form: 'Incorporation',
          filed: '2020-05-01',
          financial_year: null,
          directors: ['Asha Nair'],
          capital_inr: 100000,
        },
        {
          id: 'F2',
          form: 'Director joined',
          filed: '31/02/2021',
          financial_year: null,
          name: 'Vikram Sen',
        },
        {
          id: 'F3',
          form: 'Accounts',
          filed: '2021-10-20',
          financial_year: '2020-21',
          unit: 'lakhs',
          revenue: 50,
          profit: 5,
        },
      ],
    }

    const result = requireSuccess(parseFilings(JSON.stringify(payload)))
    expect(result.filings).toHaveLength(2)
    expect(result.invalidFilings).toHaveLength(1)
    expect(result.invalidFilings[0]?.id).toBe('F2')
    expect(result.invalidFilings[0]?.reason).toBe(
      '31/02/2021 is not a real date (use YYYY-MM-DD or DD/MM/YYYY).',
    )
  })

  it('explains a missing loan amount in plain words', () => {
    const payload = {
      company: 'Loan Trap Co',
      filings: [
        {
          id: 'L1',
          form: 'Loan registered',
          filed: '2023-06-15',
          financial_year: null,
          lender: 'ICICI Bank',
        },
      ],
    }

    const result = requireSuccess(parseFilings(JSON.stringify(payload)))
    expect(result.invalidFilings).toHaveLength(1)
    expect(result.invalidFilings[0]?.reason).toBe('The loan amount is missing.')
  })

  it('keeps an Accounts filing with valid id, date, and FY but bad unit, revenue, or profit', () => {
    const payload = {
      company: 'Unit Trap Ltd',
      filings: [
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2022-10-15',
          financial_year: '2021-22',
          unit: 'millions',
          revenue: 'not-a-number',
          profit: null,
        },
      ],
    }

    const result = requireSuccess(parseFilings(JSON.stringify(payload)))
    expect(result.invalidFilings).toHaveLength(0)
    expect(result.filings).toHaveLength(1)
    const filing = result.filings[0]
    expect(filing?.kind).toBe('accounts')
    expect(filing).toMatchObject({
      kind: 'accounts',
      accountsStatus: 'unreadable_figures',
      financialYear: '2021-22',
      unreadableReasons: [
        expect.stringContaining('unit'),
        expect.stringContaining('revenue'),
        expect.stringContaining('profit'),
      ],
    })
  })

  it('refuses input larger than 5 MB with the actual size and limit', () => {
    expect(checkFileSize(MAX_FILE_BYTES)).toBeNull()
    const slightlyOver = checkFileSize(MAX_FILE_BYTES + 1)
    expect(slightlyOver).toMatchObject({
      kind: 'too_large',
      byteLength: MAX_FILE_BYTES + 1,
      limitBytes: MAX_FILE_BYTES,
    })
    expect(slightlyOver?.message).toContain('5 MB')
    expect(slightlyOver?.message).toContain('bytes')

    const bigText = ' '.repeat(MAX_FILE_BYTES + 1024)
    const result = requireFailure(parseFilings(bigText))
    expect(result.error.kind).toBe('too_large')
    expect(result.error.message).toContain('5 MB')
    expect(formatFileSize(5.4 * 1024 * 1024)).toBe('5.4 MB')
  })

  it('strips a leading UTF-8 BOM only while parsing', () => {
    const withBom = `\uFEFF${JSON.stringify({
      company: 'BOM Co',
      filings: [],
    })}`
    const result = requireSuccess(parseFilings(withBom))
    expect(result.company).toBe('BOM Co')
    expect(result.filings).toHaveLength(0)
  })

  it('preserves unknown forms as Other filing with raw reference', () => {
    const payload = {
      company: 'Other Form Co',
      filings: [
        {
          id: 'X9',
          form: 'Registered office moved',
          filed: '15/08/2022',
          financial_year: null,
          city: 'Pune',
        },
      ],
    }

    const result = requireSuccess(parseFilings(JSON.stringify(payload)))
    const filing = result.filings[0]
    expect(filing?.kind).toBe('other')
    expect(filing?.form).toBe('Registered office moved')
    expect(filing?.filed).toBe('2022-08-15')
    expect(filing?.effectiveFinancialYear).toBe('2022-23')
    expect(filing?.raw).toMatchObject({ city: 'Pune' })
  })
})
