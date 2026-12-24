import { compareFinancialYears, formatDisplayDate } from '../dates.ts'
import { formatRupees } from '../money.ts'
import type {
  CheckContext,
  FindingDraft,
  LoanFiling,
  ParsedFiling,
} from '../types.ts'

export type LoanPair = {
  registration: LoanFiling
  repayment: LoanFiling
  status: 'repaid' | 'repaid_before_registered'
}

export type OutstandingLoan = {
  registration: LoanFiling
}

export type LoanAnalysis = {
  registrations: LoanFiling[]
  repayments: LoanFiling[]
  pairs: LoanPair[]
  outstanding: OutstandingLoan[]
  unmatchedRepayments: LoanFiling[]
}

function loanKey(filing: LoanFiling): string {
  const lender = filing.lender.trim().replace(/\s+/g, ' ').toLowerCase()
  return `${lender}::${filing.amountInr}`
}

export function analyzeLoans(filings: ParsedFiling[]): LoanAnalysis {
  const registrations = filings
    .filter((f): f is LoanFiling => f.kind === 'loan_registered')
    .sort((a, b) => a.filed.localeCompare(b.filed) || a.index - b.index)

  const repayments = filings
    .filter((f): f is LoanFiling => f.kind === 'loan_repaid')
    .sort((a, b) => a.filed.localeCompare(b.filed) || a.index - b.index)

  const regByKey = new Map<string, LoanFiling[]>()
  for (const reg of registrations) {
    const key = loanKey(reg)
    const bucket = regByKey.get(key)
    if (bucket) bucket.push(reg)
    else regByKey.set(key, [reg])
  }

  const repByKey = new Map<string, LoanFiling[]>()
  for (const rep of repayments) {
    const key = loanKey(rep)
    const bucket = repByKey.get(key)
    if (bucket) bucket.push(rep)
    else repByKey.set(key, [rep])
  }

  const pairs: LoanPair[] = []
  const outstanding: OutstandingLoan[] = []
  const unmatchedRepayments: LoanFiling[] = []

  const allKeys = new Set([...regByKey.keys(), ...repByKey.keys()])
  for (const key of allKeys) {
    const regs = regByKey.get(key) ?? []
    const reps = repByKey.get(key) ?? []
    const count = Math.max(regs.length, reps.length)

    for (let i = 0; i < count; i += 1) {
      const reg = regs[i]
      const rep = reps[i]
      if (reg && rep) {
        pairs.push({
          registration: reg,
          repayment: rep,
          status: rep.filed < reg.filed ? 'repaid_before_registered' : 'repaid',
        })
      } else if (reg) {
        outstanding.push({ registration: reg })
      } else if (rep) {
        unmatchedRepayments.push(rep)
      }
    }
  }

  return { registrations, repayments, pairs, outstanding, unmatchedRepayments }
}

function describeFilingNumberClue(regId: string, repId: string): string {
  const order = repId.localeCompare(regId, undefined, {
    numeric: true,
    sensitivity: 'base',
  })
  if (order > 0) {
    return `Filing numbers (${repId} comes after ${regId}) suggest the registration was filed before the repayment, though filing numbers do not always follow filing dates.`
  }
  if (order < 0) {
    return `Filing numbers (${repId} comes before ${regId}) suggest the repayment was filed before the registration, though filing numbers do not always follow filing dates.`
  }
  return `Filing numbers (${regId} and ${repId}) do not always follow filing dates.`
}

export function checkLoanDates(context: CheckContext): FindingDraft[] {
  const analysis = analyzeLoans(context.filings)
  const findings: FindingDraft[] = []

  for (const pair of analysis.pairs) {
    if (pair.status !== 'repaid_before_registered') continue
    const { registration: reg, repayment: rep } = pair
    const financialYears = [
      ...new Set([reg.effectiveFinancialYear, rep.effectiveFinancialYear]),
    ].sort(compareFinancialYears)

    findings.push({
      kind: 'loan_repayment_before_registration',
      group: 'check',
      title: `Loan repayment filed before registration (${reg.lender})`,
      found: `Loan of ${formatRupees(reg.amountInr)} with ${reg.lender}: repayment (${rep.id}) is filed ${formatDisplayDate(rep.filed)}, earlier than registration (${reg.id}) filed ${formatDisplayDate(reg.filed)}.`,
      did: 'Kept both dates as filed and did not show the loan as outstanding.',
      verify: `Confirm the actual registration and repayment dates. ${describeFilingNumberClue(reg.id, rep.id)}`,
      filingIds: [reg.id, rep.id],
      financialYears,
    })
  }

  for (const rep of analysis.unmatchedRepayments) {
    findings.push({
      kind: 'unmatched_loan_repayment',
      group: 'check',
      title: `Loan repayment with no registration on file (${rep.lender})`,
      found: `Repayment (${rep.id}) of ${formatRupees(rep.amountInr)} to ${rep.lender}, filed ${formatDisplayDate(rep.filed)}, has no matching loan registration in this file.`,
      did: 'Recorded the repayment on the timeline without showing an outstanding balance.',
      verify:
        'Check whether the original loan registration was filed earlier or under a different lender name or amount.',
      filingIds: [rep.id],
      financialYears: [rep.effectiveFinancialYear],
    })
  }

  return findings
}
