import { formatMonthYear } from './dates.ts'
import { formatRupees } from './money.ts'
import type { ShareAllotmentSummary } from './story-types.ts'
import type { Finding } from './types.ts'

function formatPhraseList(phrases: string[]): string {
  if (phrases.length === 0) return ''
  if (phrases.length === 1) return phrases[0] ?? ''
  if (phrases.length === 2) return `${phrases[0]} and ${phrases[1]}`
  const head = phrases.slice(0, -1).join(', ')
  const tail = phrases[phrases.length - 1]
  return `${head}, and ${tail}`
}

function summarizeCheckProblems(checkFindings: Finding[]): string[] {
  const unitMistakes = checkFindings.filter((f) => f.kind === 'unit_mistake')
  const loanIssues = checkFindings.filter(
    (f) =>
      f.kind === 'loan_repayment_before_registration' ||
      f.kind === 'unmatched_loan_repayment',
  )
  const missingAccounts = checkFindings.filter(
    (f) => f.kind === 'missing_accounts',
  )
  const unreadableAccounts = checkFindings.filter(
    (f) => f.kind === 'unreadable_accounts_figures',
  )
  const idConflicts = checkFindings.filter((f) => f.kind === 'same_id_conflict')
  const directorIssues = checkFindings.filter(
    (f) =>
      f.kind === 'director_joined_twice' ||
      f.kind === 'director_left_not_on_board',
  )
  const dateIssues = checkFindings.filter(
    (f) =>
      f.kind === 'filed_before_incorporation' ||
      f.kind === 'filed_in_future' ||
      f.kind === 'accounts_before_year_end',
  )
  const missingAnnualReturns = checkFindings.find(
    (f) => f.kind === 'missing_annual_returns',
  )

  const phrases: string[] = []
  if (unitMistakes.length === 1) phrases.push("one year's unit looks wrong")
  else if (unitMistakes.length > 1) {
    phrases.push(`${unitMistakes.length} years' units look wrong`)
  }

  if (loanIssues.length === 1) phrases.push("one loan's dates do not add up")
  else if (loanIssues.length > 1) {
    phrases.push(`${loanIssues.length} loans' dates do not add up`)
  }

  if (missingAccounts.length === 1) {
    const fy = missingAccounts[0]?.financialYears[0]
    phrases.push(fy ? `FY ${fy} has no accounts` : 'one year has no accounts')
  } else if (missingAccounts.length > 1) {
    phrases.push(`${missingAccounts.length} years have no accounts`)
  }

  if (unreadableAccounts.length === 1) {
    const fy = unreadableAccounts[0]?.financialYears[0]
    phrases.push(
      fy
        ? `FY ${fy} has unreadable accounts figures`
        : 'one year has unreadable accounts figures',
    )
  } else if (unreadableAccounts.length > 1) {
    phrases.push(
      `${unreadableAccounts.length} years have unreadable accounts figures`,
    )
  }

  if (idConflicts.length === 1) {
    phrases.push('one filing ID has conflicting records')
  } else if (idConflicts.length > 1) {
    phrases.push(`${idConflicts.length} filing IDs have conflicting records`)
  }

  if (directorIssues.length > 0) phrases.push('director records do not match')
  if (dateIssues.length > 0) phrases.push('some filing dates look out of order')

  if (missingAnnualReturns) {
    const count = missingAnnualReturns.financialYears.length
    phrases.push(
      count === 1
        ? 'one annual return is not in this file'
        : `${count} annual returns are not in this file`,
    )
  }

  return phrases
}

export function buildStorySentences(params: {
  company: string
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
    const firstFullTag = params.isPartFirstYear ? ', its first full year,' : ''
    if (
      params.latestAccounts.revenueRupees === params.firstFullYear.revenueRupees
    ) {
      sentences.push(
        `Revenue stayed at ${params.latestAccounts.revenueDisplay} from FY ${params.firstFullYear.fy}${firstFullTag} to FY ${params.latestAccounts.fy}.`,
      )
    } else {
      const verb =
        params.latestAccounts.revenueRupees > params.firstFullYear.revenueRupees
          ? 'grew'
          : 'fell'
      sentences.push(
        `Revenue ${verb} from ${params.firstFullYear.revenueDisplay} in FY ${params.firstFullYear.fy}${firstFullTag} to ${params.latestAccounts.revenueDisplay} in FY ${params.latestAccounts.fy}.`,
      )
    }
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
    const phrases = summarizeCheckProblems(params.checkFindings)
    sentences.push(`Before relying on this: ${formatPhraseList(phrases)}.`)
  }

  return sentences
}
