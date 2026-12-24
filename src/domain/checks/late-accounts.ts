import { formatDisplayDate, fyCutoffDate } from '../dates.ts'
import type { CheckContext, FindingDraft } from '../types.ts'

const OFFICIAL_AGM_EXTENSIONS: Record<string, string> = {
  '2019-20':
    'the deadline for annual general meetings was extended to 31 December 2020 because of COVID-19, so this is not necessarily late',
}

export function checkLateAccounts(context: CheckContext): FindingDraft[] {
  const findings: FindingDraft[] = []

  for (const summary of context.accountsByYear.values()) {
    const first = summary.all[0]
    if (!first) continue

    const usualCutoff = fyCutoffDate(summary.financialYear)
    if (first.filed <= usualCutoff) continue

    const extensionNote = OFFICIAL_AGM_EXTENSIONS[summary.financialYear]
    const extensionSuffix = extensionNote ? ` However, ${extensionNote}.` : ''

    findings.push({
      kind: 'late_accounts',
      group: 'context',
      title: `FY ${summary.financialYear} accounts filed after 30 November`,
      found: `The first accounts for FY ${summary.financialYear} (${first.id}) were filed on ${formatDisplayDate(first.filed)}, after the usual ${formatDisplayDate(usualCutoff)} window.${extensionSuffix}`,
      did:
        'Included the figures under FY ' +
        summary.financialYear +
        ' with the exact filing date shown.',
      filingIds: [first.id],
      financialYears: [summary.financialYear],
    })
  }

  return findings
}
