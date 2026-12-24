import { formatMonthYear } from './dates.ts'
import { formatRupees } from './money.ts'
import type { ShareAllotmentSummary } from './story-types.ts'
import type { Finding } from './types.ts'

export function buildStorySentences(params: {
  company: string
  totalFilings: number
  incorporationDate: string | null
  firstFullYear: { fy: string; revenueDisplay: string } | null
  latestAccounts: { fy: string; revenueDisplay: string } | null
  lossYears: string[]
  totalAccountsYears: number
  shareAllotments: ShareAllotmentSummary[]
  loansCount: number
  totalLoansInr: number
  checkFindings: Finding[]
}): string[] {
  if (params.totalFilings === 0) {
    return [`No filings yet for ${params.company}.`]
  }

  const sentences: string[] = []
  if (params.incorporationDate) {
    sentences.push(
      `${params.company} was set up in ${formatMonthYear(params.incorporationDate, 'long')}.`,
    )
  }

  if (
    params.firstFullYear &&
    params.latestAccounts &&
    params.firstFullYear.fy !== params.latestAccounts.fy
  ) {
    sentences.push(
      `Revenue moved from ${params.firstFullYear.revenueDisplay} in FY ${params.firstFullYear.fy} to ${params.latestAccounts.revenueDisplay} in FY ${params.latestAccounts.fy}.`,
    )
  } else if (params.latestAccounts) {
    sentences.push(
      `Latest revenue on file is ${params.latestAccounts.revenueDisplay} in FY ${params.latestAccounts.fy}.`,
    )
  }

  if (params.totalAccountsYears > 0) {
    if (params.lossYears.length === 0) {
      sentences.push('It made a profit in every year on file.')
    } else if (params.lossYears.length === params.totalAccountsYears) {
      sentences.push('It reported a loss in every year on file.')
    } else {
      const list = params.lossYears.map((fy) => `FY ${fy}`).join(' and ')
      sentences.push(
        `It made a loss in ${list}, and a profit in every other year on file.`,
      )
    }
  }

  const raisedTotal = params.shareAllotments.reduce(
    (sum, s) => sum + s.raisedInr,
    0,
  )
  if (raisedTotal > 0 && params.loansCount > 0) {
    sentences.push(
      `It raised ${formatRupees(raisedTotal)} by allotting shares and registered ${formatRupees(params.totalLoansInr)} in loans.`,
    )
  } else if (raisedTotal > 0) {
    sentences.push(
      `It raised ${formatRupees(raisedTotal)} by allotting shares.`,
    )
  } else if (params.loansCount > 0) {
    sentences.push(
      `It registered ${formatRupees(params.totalLoansInr)} in loans.`,
    )
  }

  if (params.checkFindings.length > 0) {
    sentences.push(
      `Before relying on this: ${params.checkFindings.length} ${params.checkFindings.length === 1 ? 'item needs' : 'items need'} checking in the filings.`,
    )
  }

  return sentences
}
