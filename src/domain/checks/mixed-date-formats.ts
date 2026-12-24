import { compareFinancialYears } from '../dates.ts'
import type { CheckContext, Finding, ParsedFiling } from '../types.ts'

function collectDmyFilings(context: CheckContext): ParsedFiling[] {
  const result: ParsedFiling[] = []
  for (const filing of context.filings) {
    if (filing.dateFormat === 'dmy') result.push(filing)
  }
  for (const group of context.duplicateGroups) {
    for (const dropped of group.dropped) {
      if (dropped.dateFormat === 'dmy') result.push(dropped)
    }
  }
  return result
}

export function checkMixedDateFormats(context: CheckContext): Finding[] {
  if (context.dateFormatsSeen.length <= 1) return []

  const dmyFilings = collectDmyFilings(context)
  const filingIds = [...new Set(dmyFilings.map((f) => f.id))]
  const financialYears = [
    ...new Set(dmyFilings.map((f) => f.effectiveFinancialYear)),
  ].sort(compareFinancialYears)

  const examples = dmyFilings
    .slice(0, 3)
    .map((f) => `${f.filedRaw.trim()} on ${f.id}`)
    .join(', ')

  return [
    {
      kind: 'mixed_date_formats',
      group: 'handled',
      title: 'Mixed date formats standardized',
      found: `Filed dates mix YYYY-MM-DD and DD/MM/YYYY (Indian order)${examples ? `, including ${examples}` : ''}.`,
      did: 'Converted all dates into calendar dates (YYYY-MM-DD) with no time-zone shift and formatted them consistently.',
      filingIds,
      financialYears,
    },
  ]
}
