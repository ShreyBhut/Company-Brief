import { fyCutoffDate, listFinancialYears } from '../dates.ts'
import type { CheckContext, FindingDraft } from '../types.ts'

export function checkMissingAnnualReturns(
  context: CheckContext,
): FindingDraft[] {
  if (context.accountsYears.length === 0) return []

  const first = context.accountsYears[0]
  const last = context.accountsYears[context.accountsYears.length - 1]
  if (!first || !last) return []

  const missingYears: string[] = []
  for (const fy of listFinancialYears(first, last)) {
    if (context.annualReturnsByYear.has(fy)) continue
    if (context.today <= fyCutoffDate(fy)) continue
    missingYears.push(fy)
  }

  if (missingYears.length === 0) return []

  const yearLabels = missingYears.map((y) => `FY ${y}`).join(', ')
  return [
    {
      kind: 'missing_annual_returns',
      group: 'check',
      title:
        missingYears.length === 1
          ? '1 annual return not in this file'
          : `${missingYears.length} annual returns not in this file`,
      found: `Annual returns for ${yearLabels} are not in this file.`,
      did: 'Listed shareholder counts only for years with an Annual return filing, without assuming other years were not filed.',
      verify:
        'Confirm whether annual returns for these years were filed separately or omitted from this export.',
      filingIds: [],
      financialYears: missingYears,
    },
  ]
}
