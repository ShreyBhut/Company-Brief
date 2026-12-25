import { formatMonthYear } from './dates.ts'
import { formatRupees } from './money.ts'
import type { ShareAllotmentSummary } from './story-types.ts'

export function buildStoryNarrative(params: {
  totalFilings: number
  incorporationDate: string | null
  isPartFirstYear: boolean
  firstFullYear: {
    fy: string
    revenueRupees: number
    revenueDisplay: string
  } | null
  latestAccounts: {
    fy: string
    revenueRupees: number
    revenueDisplay: string
  } | null
  lossYears: string[]
  totalAccountsYears: number
  shareAllotments: ShareAllotmentSummary[]
  loansCount: number
  totalLoansInr: number
}): { headline: string; sentences: string[] } {
  if (params.totalFilings === 0) {
    return {
      headline: 'No filings yet',
      sentences: ['No filings are on record yet.'],
    }
  }

  let headline = 'No accounts on file yet'
  const sentences: string[] = []

  const hasSpan =
    params.firstFullYear !== null &&
    params.latestAccounts !== null &&
    params.firstFullYear.fy !== params.latestAccounts.fy

  if (hasSpan && params.firstFullYear && params.latestAccounts) {
    if (
      params.latestAccounts.revenueRupees === params.firstFullYear.revenueRupees
    ) {
      headline = `Revenue stayed at ${params.latestAccounts.revenueDisplay}`
    } else {
      const verb =
        params.latestAccounts.revenueRupees > params.firstFullYear.revenueRupees
          ? 'grew'
          : 'fell'
      headline = `Revenue ${verb} from ${params.firstFullYear.revenueDisplay} to ${params.latestAccounts.revenueDisplay}`
    }
  } else if (params.latestAccounts) {
    headline = `Revenue was ${params.latestAccounts.revenueDisplay} in FY ${params.latestAccounts.fy}`
  }

  if (
    params.incorporationDate &&
    hasSpan &&
    params.firstFullYear &&
    params.latestAccounts
  ) {
    const firstFullTag = params.isPartFirstYear ? ', its first full year,' : ''
    sentences.push(
      `Set up in ${formatMonthYear(params.incorporationDate, 'long')}. Revenue growth compares FY ${params.firstFullYear.fy}${firstFullTag} with FY ${params.latestAccounts.fy}.`,
    )
  } else if (params.incorporationDate) {
    sentences.push(
      `Set up in ${formatMonthYear(params.incorporationDate, 'long')}.`,
    )
  } else if (hasSpan && params.firstFullYear && params.latestAccounts) {
    const firstFullTag = params.isPartFirstYear ? ', its first full year,' : ''
    sentences.push(
      `Revenue growth compares FY ${params.firstFullYear.fy}${firstFullTag} with FY ${params.latestAccounts.fy}.`,
    )
  }

  if (params.totalAccountsYears > 0) {
    const singleFy = params.latestAccounts?.fy
    if (params.lossYears.length === 0) {
      sentences.push(
        params.totalAccountsYears === 1 && singleFy
          ? `It made a profit in FY ${singleFy}.`
          : 'It made a profit in every year on file.',
      )
    } else if (params.lossYears.length === params.totalAccountsYears) {
      sentences.push(
        params.totalAccountsYears === 1 && singleFy
          ? `It reported a loss in FY ${singleFy}.`
          : 'It reported a loss in every year on file.',
      )
    } else {
      const labeled = params.lossYears.map((fy) => `FY ${fy}`)
      const list =
        labeled.length === 1
          ? labeled[0]
          : labeled.length === 2
            ? `${labeled[0]} and ${labeled[1]}`
            : `${labeled.slice(0, -1).join(', ')} and ${labeled[labeled.length - 1]}`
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

  return { headline, sentences }
}
