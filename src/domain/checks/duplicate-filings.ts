import { compareFinancialYears, formatDisplayDate } from '../dates.ts'
import type { CheckContext, FindingDraft } from '../types.ts'

export function checkDuplicateFilings(context: CheckContext): FindingDraft[] {
  const findings: FindingDraft[] = []

  if (context.duplicateGroups.length > 0) {
    const droppedCount = context.duplicateGroups.reduce(
      (sum, group) => sum + group.dropped.length,
      0,
    )
    const filingIds = context.duplicateGroups.map((g) => g.id)
    const financialYears = [
      ...new Set(
        context.duplicateGroups.map((g) => g.kept.effectiveFinancialYear),
      ),
    ].sort(compareFinancialYears)

    const summaryParts = context.duplicateGroups.map((group) => {
      const totalCopies = 1 + group.dropped.length
      const rawDates = [
        group.kept.filedRaw,
        ...group.dropped.map((d) => d.filedRaw),
      ]
      const uniqueRawDates = [...new Set(rawDates)]
      const dateNote =
        uniqueRawDates.length > 1
          ? ` (with date formats ${uniqueRawDates.join(' and ')})`
          : ` (filed ${formatDisplayDate(group.kept.filed)})`
      return `${group.id} (${group.kept.form}, FY ${group.kept.effectiveFinancialYear}) appears ${totalCopies} times${dateNote}`
    })

    findings.push({
      kind: 'duplicate_filing',
      group: 'handled',
      title:
        droppedCount === 1
          ? '1 duplicate filing removed'
          : `${droppedCount} duplicate filings removed`,
      found: `${summaryParts.join('; ')}, identical after normalizing date format and whitespace.`,
      did: `Counted each duplicate once: ${context.filings.length} unique filings remain from ${context.totalRecords} records.`,
      filingIds,
      financialYears,
    })
  }

  for (const conflict of context.sameIdConflicts) {
    const financialYears = [
      ...new Set(conflict.filings.map((f) => f.effectiveFinancialYear)),
    ].sort(compareFinancialYears)
    const descriptions = conflict.filings.map(
      (f) => `${f.form} filed ${formatDisplayDate(f.filed)}`,
    )

    findings.push({
      kind: 'same_id_conflict',
      group: 'check',
      title: `Filing ID ${conflict.id} appears with conflicting values`,
      found: `${conflict.filings.length} records share ID ${conflict.id} with different contents: ${descriptions.join('; ')}.`,
      did: 'Kept all conflicting records and flagged the ID instead of guessing which one is right.',
      verify: `Confirm with your filings source which record for ${conflict.id} is accurate.`,
      filingIds: [conflict.id],
      financialYears,
    })
  }

  return findings
}
