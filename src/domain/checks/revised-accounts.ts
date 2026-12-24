import { formatDisplayDate } from '../dates.ts'
import { formatRupees, formatSignedRupees } from '../money.ts'
import type {
  AccountsFiling,
  AccountsYearSummary,
  CheckContext,
  FindingDraft,
} from '../types.ts'

export type RevisionDelta = {
  financialYear: string
  previous: AccountsFiling
  active: AccountsFiling
  revenueDeltaRupees: number | null
  profitDeltaRupees: number | null
}

export function getRevisionDelta(
  summary: AccountsYearSummary,
): RevisionDelta | null {
  if (summary.superseded.length === 0) return null
  const previous = summary.superseded[summary.superseded.length - 1]
  if (!previous) return null

  const active = summary.active
  const bothValid =
    previous.accountsStatus === 'valid' && active.accountsStatus === 'valid'

  return {
    financialYear: summary.financialYear,
    previous,
    active,
    revenueDeltaRupees: bothValid
      ? active.revenueRupees - previous.revenueRupees
      : null,
    profitDeltaRupees: bothValid
      ? active.profitRupees - previous.profitRupees
      : null,
  }
}

function describeFilingValues(filing: AccountsFiling): string {
  const date = formatDisplayDate(filing.filed)
  if (filing.accountsStatus !== 'valid') {
    return `${filing.id} (filed ${date}, unreadable figures)`
  }
  return `${filing.id} (filed ${date}, revenue ${formatRupees(filing.revenueRupees)}, profit ${formatRupees(filing.profitRupees)})`
}

export function checkRevisedAccounts(context: CheckContext): FindingDraft[] {
  const findings: FindingDraft[] = []

  for (const summary of context.accountsByYear.values()) {
    const delta = getRevisionDelta(summary)
    if (!delta) continue

    const supersededIds = summary.superseded.map((f) => f.id)
    const noteText = summary.active.note
      ? ` marked "${summary.active.note}"`
      : ''
    const diffText =
      delta.revenueDeltaRupees !== null && delta.profitDeltaRupees !== null
        ? ` Difference: revenue ${formatSignedRupees(delta.revenueDeltaRupees)}, profit ${formatSignedRupees(delta.profitDeltaRupees)}.`
        : ''

    findings.push({
      kind: 'revised_accounts',
      group: 'handled',
      title: `Revised accounts used for FY ${summary.financialYear}`,
      found: `FY ${summary.financialYear} has ${summary.all.length} Accounts filings: ${describeFilingValues(delta.previous)}, then ${describeFilingValues(delta.active)}${noteText}.${diffText}`,
      did: `Used the latest filing (${delta.active.id}, filed ${formatDisplayDate(delta.active.filed)}) and marked ${supersededIds.join(', ')} as superseded instead of adding them.`,
      filingIds: summary.all.map((f) => f.id),
      financialYears: [summary.financialYear],
    })
  }

  return findings
}
