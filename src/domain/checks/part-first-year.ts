import { formatDisplayDate, fyStartDate } from '../dates.ts'
import type { CheckContext, FindingDraft, NormalizedContext } from '../types.ts'

export function isPartFirstAccountsYear(context: NormalizedContext): boolean {
  const inc = context.incorporation
  const firstAccountsFy = context.accountsYears[0]
  if (!inc || !firstAccountsFy) return false
  return inc.filed > fyStartDate(firstAccountsFy)
}

export function checkPartFirstYear(context: CheckContext): FindingDraft[] {
  if (!isPartFirstAccountsYear(context)) return []

  const inc = context.incorporation
  const firstAccountsFy = context.accountsYears[0]
  if (!inc || !firstAccountsFy) return []

  const firstSummary = context.accountsByYear.get(firstAccountsFy)
  const filingIds = firstSummary
    ? [inc.id, ...firstSummary.all.map((f) => f.id)]
    : [inc.id]

  return [
    {
      kind: 'part_first_year',
      group: 'context',
      title: `FY ${firstAccountsFy} is a part year`,
      found: `Company was incorporated on ${formatDisplayDate(inc.filed)}, after ${formatDisplayDate(fyStartDate(firstAccountsFy))}, so FY ${firstAccountsFy} covers less than 12 months.`,
      did: `Left FY ${firstAccountsFy} in the ledger and measured long-term growth from the first full financial year instead.`,
      filingIds,
      financialYears: [firstAccountsFy],
    },
  ]
}
