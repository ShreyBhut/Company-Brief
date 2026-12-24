import { formatDisplayDate } from '../dates.ts'
import type { CheckContext, Finding } from '../types.ts'

export function checkUnreadableAccounts(context: CheckContext): Finding[] {
  const findings: Finding[] = []

  for (const summary of context.accountsByYear.values()) {
    const filing = summary.active
    if (filing.accountsStatus !== 'unreadable_figures') continue

    findings.push({
      kind: 'unreadable_accounts_figures',
      group: 'check',
      title: `Unreadable accounts figures for FY ${filing.financialYear}`,
      found: `Accounts (${filing.id}, filed ${formatDisplayDate(filing.filed)}) for FY ${filing.financialYear} have ${filing.unreadableReasons.join(', ')}.`,
      did: `Kept FY ${filing.financialYear} on the timeline (not marked as missing accounts) and left its figures out of charts and calculations.`,
      verify: `Check the original unit, revenue, and profit fields in ${filing.id}.`,
      filingIds: [filing.id],
      financialYears: [filing.financialYear],
    })
  }

  return findings
}
