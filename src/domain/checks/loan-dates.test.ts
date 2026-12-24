import { describe, expect, it } from 'vitest'
import sampleRaw from '../../data/filings.json?raw'
import { normalizeFilings } from '../normalize.ts'
import { parseFilings } from '../parse.ts'
import type { CheckContext } from '../types.ts'
import { analyzeLoans, checkLoanDates } from './loan-dates.ts'

function buildContext(rawText: string): CheckContext {
  const parsed = parseFilings(rawText)
  if (!parsed.ok) throw new Error(parsed.error.message)
  return { ...normalizeFilings(parsed), today: '2026-12-24' }
}

describe('checkLoanDates and analyzeLoans', () => {
  it('flags S1190 repaid before S1102 registration and never marks the loan outstanding', () => {
    const ctx = buildContext(sampleRaw)
    const analysis = analyzeLoans(ctx.filings)

    expect(analysis.outstanding).toEqual([])
    expect(analysis.pairs).toHaveLength(1)
    expect(analysis.pairs[0]?.status).toBe('repaid_before_registered')

    const findings = checkLoanDates(ctx)
    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      kind: 'loan_repayment_before_registration',
      group: 'check',
      filingIds: ['S1102', 'S1190'],
      financialYears: ['2019-20'],
    })
    expect(findings[0]?.found).toContain('30 Jun 2019')
    expect(findings[0]?.found).toContain('20 Jan 2020')
    expect(findings[0]?.did).toContain('did not show the loan as outstanding')
    expect(findings[0]?.verify).toContain(
      'suggest the registration was filed before the repayment',
    )
    expect(findings[0]?.verify).toMatch(/do not always follow filing dates/i)
  })

  it('explains reverse filing numbers without hard-coding IDs', () => {
    const payload = {
      company: 'Reverse ID Loan Co',
      filings: [
        {
          id: 'LN-20',
          form: 'Loan registered',
          filed: '2022-09-01',
          financial_year: null,
          lender: 'Deccan Bank',
          amount_inr: 2000000,
        },
        {
          id: 'LN-05',
          form: 'Loan repaid',
          filed: '2022-04-01',
          financial_year: null,
          lender: 'Deccan Bank',
          amount_inr: 2000000,
        },
      ],
    }

    const findings = checkLoanDates(buildContext(JSON.stringify(payload)))
    expect(findings).toHaveLength(1)
    expect(findings[0]?.verify).toContain(
      'suggest the repayment was filed before the registration',
    )
    expect(findings[0]?.verify).toContain('LN-05')
    expect(findings[0]?.verify).toContain('LN-20')
  })

  it('flags a repayment with no matching registration', () => {
    const payload = {
      company: 'Unmatched Loan Co',
      filings: [
        {
          id: 'L9',
          form: 'Loan repaid',
          filed: '2022-05-10',
          financial_year: null,
          lender: 'Metro Bank',
          amount_inr: 5000000,
        },
      ],
    }

    const ctx = buildContext(JSON.stringify(payload))
    expect(analyzeLoans(ctx.filings).outstanding).toEqual([])
    const findings = checkLoanDates(ctx)
    expect(findings).toHaveLength(1)
    expect(findings[0]).toMatchObject({
      kind: 'unmatched_loan_repayment',
      group: 'check',
      filingIds: ['L9'],
      financialYears: ['2022-23'],
    })
  })

  it('tracks an unrepaid loan as outstanding with no findings, and clears repaid loans', () => {
    const payload = {
      company: 'Mixed Loans Co',
      filings: [
        {
          id: 'L1',
          form: 'Loan registered',
          filed: '2021-06-01',
          financial_year: null,
          lender: 'State Bank',
          amount_inr: 3000000,
        },
        {
          id: 'L2',
          form: 'Loan repaid',
          filed: '2023-03-01',
          financial_year: null,
          lender: 'State Bank',
          amount_inr: 3000000,
        },
        {
          id: 'L3',
          form: 'Loan registered',
          filed: '2024-02-01',
          financial_year: null,
          lender: 'Axis Bank',
          amount_inr: 7500000,
        },
      ],
    }

    const ctx = buildContext(JSON.stringify(payload))
    expect(checkLoanDates(ctx)).toEqual([])
    const analysis = analyzeLoans(ctx.filings)
    expect(analysis.outstanding).toHaveLength(1)
    expect(analysis.outstanding[0]?.registration.id).toBe('L3')
  })
})
