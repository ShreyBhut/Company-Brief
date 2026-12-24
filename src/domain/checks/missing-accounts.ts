import { listFinancialYears } from '../dates.ts'
import type { CheckContext, FindingDraft } from '../types.ts'

export function checkMissingAccounts(context: CheckContext): FindingDraft[] {
  if (context.accountsYears.length < 2) return []

  const first = context.accountsYears[0]
  const last = context.accountsYears[context.accountsYears.length - 1]
  if (!first || !last) return []

  const findings: FindingDraft[] = []
  for (const fy of listFinancialYears(first, last)) {
    if (context.accountsByYear.has(fy)) continue
    findings.push({
      kind: 'missing_accounts',
      group: 'check',
      title: `No accounts in this file for FY ${fy}`,
      found: `No accounts in this file for FY ${fy} (between FY ${first} and FY ${last}).`,
      did: 'Kept the year on the timeline labelled "No accounts" and compared the following year against the latest earlier accounts instead.',
      verify: `Confirm whether accounts for FY ${fy} were omitted from this export or filed separately.`,
      filingIds: [],
      financialYears: [fy],
    })
  }

  return findings
}
