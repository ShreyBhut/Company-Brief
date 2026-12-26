import { compareFinancialYears } from '../dates.ts'
import {
  MONEY_UNITS,
  formatRupees,
  toWholeRupees,
  type MoneyUnit,
} from '../money.ts'
import type {
  CheckContext,
  FindingDraft,
  NormalizedContext,
  ValidAccountsFiling,
} from '../types.ts'

const OUTLIER_RATIO_THRESHOLD = 20
const SUGGESTION_RATIO_THRESHOLD = 3

export type UnitMistake = {
  financialYear: string
  filingId: string
  filedUnit: MoneyUnit
  filedRevenueRupees: number
  filedProfitRupees: number
  comparisonRevenueRupees: number
  ratio: number
  suggestedUnit: MoneyUnit | null
  suggestedRevenueRupees: number | null
  suggestedProfitRupees: number | null
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 1) {
    return sorted[mid] ?? 0
  }
  const low = sorted[mid - 1] ?? 0
  const high = sorted[mid] ?? 0
  return Math.sqrt(low * high)
}

function symmetricRatio(a: number, b: number): number {
  return Math.max(a / b, b / a)
}

function suggestAlternativeUnit(
  filing: ValidAccountsFiling,
  comparisonRevenue: number,
): MoneyUnit | null {
  const matches: MoneyUnit[] = []
  for (const unit of MONEY_UNITS) {
    if (unit === filing.unit) continue
    const candidateRevenue = toWholeRupees(filing.revenue, unit)
    if (
      candidateRevenue > 0 &&
      symmetricRatio(candidateRevenue, comparisonRevenue) <=
        SUGGESTION_RATIO_THRESHOLD
    ) {
      matches.push(unit)
    }
  }
  return matches.length === 1 ? (matches[0] ?? null) : null
}

export function detectUnitMistakes(
  context: NormalizedContext,
): Map<string, UnitMistake> {
  const unflagged: ValidAccountsFiling[] = []
  for (const fy of context.accountsYears) {
    const active = context.accountsByYear.get(fy)?.active
    if (
      active &&
      active.accountsStatus === 'valid' &&
      active.revenueRupees > 0
    ) {
      unflagged.push(active)
    }
  }

  const flagged: UnitMistake[] = []

  while (unflagged.length >= 3) {
    let worstIndex = -1
    let worstRatio = 0
    let worstComparison = 0

    for (let i = 0; i < unflagged.length; i += 1) {
      const current = unflagged[i]
      if (!current) continue
      const neighbors = [
        ...unflagged.slice(Math.max(0, i - 2), i),
        ...unflagged.slice(i + 1, i + 3),
      ]
      const comparison = median(neighbors.map((n) => n.revenueRupees))
      if (comparison <= 0) continue

      const ratio = symmetricRatio(current.revenueRupees, comparison)
      if (ratio > worstRatio) {
        worstRatio = ratio
        worstIndex = i
        worstComparison = comparison
      }
    }

    if (worstIndex === -1 || worstRatio <= OUTLIER_RATIO_THRESHOLD) {
      break
    }

    const [outlier] = unflagged.splice(worstIndex, 1)
    if (!outlier) break

    const suggestedUnit = suggestAlternativeUnit(outlier, worstComparison)
    flagged.push({
      financialYear: outlier.financialYear,
      filingId: outlier.id,
      filedUnit: outlier.unit,
      filedRevenueRupees: outlier.revenueRupees,
      filedProfitRupees: outlier.profitRupees,
      comparisonRevenueRupees: Math.round(worstComparison),
      ratio: worstRatio,
      suggestedUnit,
      suggestedRevenueRupees: suggestedUnit
        ? toWholeRupees(outlier.revenue, suggestedUnit)
        : null,
      suggestedProfitRupees: suggestedUnit
        ? toWholeRupees(outlier.profit, suggestedUnit)
        : null,
    })
  }

  flagged.sort((a, b) =>
    compareFinancialYears(a.financialYear, b.financialYear),
  )
  return new Map(flagged.map((item) => [item.financialYear, item]))
}

export function checkUnitMistake(context: CheckContext): FindingDraft[] {
  const mistakes = detectUnitMistakes(context)
  const findings: FindingDraft[] = []

  for (const mistake of mistakes.values()) {
    const filedSummary = `revenue ${formatRupees(mistake.filedRevenueRupees)} and profit ${formatRupees(mistake.filedProfitRupees)} (filed in ${mistake.filedUnit})`

    if (
      mistake.suggestedUnit &&
      mistake.suggestedRevenueRupees !== null &&
      mistake.suggestedProfitRupees !== null
    ) {
      const didText =
        context.view === 'filed'
          ? `Showing the filed values (${formatRupees(mistake.filedRevenueRupees)} revenue and ${formatRupees(mistake.filedProfitRupees)} profit) and marking year-on-year changes involving FY ${mistake.financialYear} as "not comparable". Switch to "Likely figures" to see the suggested ${mistake.suggestedUnit} reading.`
          : `In "Likely figures" view, read both figures in ${mistake.suggestedUnit} as ${formatRupees(mistake.suggestedRevenueRupees)} revenue and ${formatRupees(mistake.suggestedProfitRupees)} profit, keeping the filed numbers beside them.`

      findings.push({
        kind: 'unit_mistake',
        group: 'check',
        title: `Probable unit mistake in FY ${mistake.financialYear}`,
        found: `FY ${mistake.financialYear} (${mistake.filingId}) reports ${filedSummary}, about ${Math.round(mistake.ratio)}× off nearby years (comparison median ${formatRupees(mistake.comparisonRevenueRupees)}).`,
        did: didText,
        verify: `Confirm with the filed balance sheet whether FY ${mistake.financialYear} (${mistake.filingId}) was meant to be in ${mistake.suggestedUnit}.`,
        filingIds: [mistake.filingId],
        financialYears: [mistake.financialYear],
      })
    } else {
      findings.push({
        kind: 'unit_mistake',
        group: 'check',
        title: `Unusual revenue jump or drop in FY ${mistake.financialYear}`,
        found: `FY ${mistake.financialYear} (${mistake.filingId}) reports ${filedSummary}, about ${Math.round(mistake.ratio)}× off nearby years (comparison median ${formatRupees(mistake.comparisonRevenueRupees)}).`,
        did: 'Flagged the year with no single alternative unit suggested because no unit brings revenue within 3× of nearby years.',
        verify: `Confirm the unit and revenue figure in the filed accounts for FY ${mistake.financialYear} (${mistake.filingId}).`,
        filingIds: [mistake.filingId],
        financialYears: [mistake.financialYear],
      })
    }
  }

  return findings
}
