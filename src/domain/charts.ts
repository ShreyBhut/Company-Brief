import { computeNiceScale, type ChartScale } from './chart-scale.ts'
import type { YearStoryRow } from './story-types.ts'
import type { Finding } from './types.ts'

export {
  computeNiceScale,
  type ChartScale,
  type ChartScaleTick,
} from './chart-scale.ts'

export type ChartBarDatum = {
  valueRupees: number | null
  display: string
  filedDisplay: string | null
  changeDisplay: string
  isLoss: boolean
  barPct: number
  hasBar: boolean
  minBarPx: 0 | 2
  direction: 'positive' | 'negative' | 'zero' | 'none'
  ariaLabel: string
}

export type ChartYearColumn = {
  financialYear: string
  status: 'valid' | 'no_accounts' | 'unreadable_figures'
  filingId: string | null
  filingIndex: number | null
  isRevised: boolean
  isLikelyAdjusted: boolean
  isCheckUnit: boolean
  marginDisplay: string | null
  findingMarkers: {
    unitMistakeId: string | null
    revisedId: string | null
    missingAccountsId: string | null
    unreadableId: string | null
  }
  revenue: ChartBarDatum
  profit: ChartBarDatum
}

export type FinancialChartsModel = {
  hasAccounts: boolean
  years: ChartYearColumn[]
  flaggedUnitYears: string[]
  revenueScale: ChartScale
  profitScale: ChartScale
}

function buildBarAriaLabel(params: {
  fy: string
  metric: 'revenue' | 'profit'
  display: string
  isLoss: boolean
  isLikelyAdjusted: boolean
  filedDisplay: string | null
  isCheckUnit: boolean
  isRevised: boolean
  changeDisplay: string
}): string {
  const valueText = params.isLoss ? `${params.display} loss` : params.display
  const parts: string[] = [`FY ${params.fy} ${params.metric}: ${valueText}`]
  if (params.isLikelyAdjusted && params.filedDisplay) {
    parts.push(`likely, filed ${params.filedDisplay}`)
  } else if (params.isCheckUnit) {
    parts.push('check unit')
  }
  if (params.isRevised) parts.push('revised accounts')
  if (params.changeDisplay && params.changeDisplay !== '—') {
    parts.push(`change: ${params.changeDisplay}`)
  }
  return parts.join(', ')
}

function makeBarDatum(params: {
  fy: string
  metric: 'revenue' | 'profit'
  valueRupees: number | null
  display: string
  filedDisplay: string | null
  changeDisplay: string
  scale: ChartScale
  isLikelyAdjusted: boolean
  isCheckUnit: boolean
  isRevised: boolean
}): ChartBarDatum {
  const { valueRupees, scale } = params
  if (valueRupees === null) {
    return {
      valueRupees: null,
      display: params.display,
      filedDisplay: null,
      changeDisplay: '—',
      isLoss: false,
      barPct: 0,
      hasBar: false,
      minBarPx: 0,
      direction: 'none',
      ariaLabel: `FY ${params.fy} ${params.metric}: ${params.display}`,
    }
  }

  const isLoss = valueRupees < 0
  const hasBar = valueRupees !== 0
  const barPct = hasBar ? (Math.abs(valueRupees) / scale.spanRupees) * 100 : 0
  const direction: ChartBarDatum['direction'] =
    valueRupees > 0 ? 'positive' : valueRupees < 0 ? 'negative' : 'zero'

  return {
    valueRupees,
    display: params.display,
    filedDisplay: params.isLikelyAdjusted ? params.filedDisplay : null,
    changeDisplay: params.changeDisplay,
    isLoss,
    barPct,
    hasBar,
    minBarPx: hasBar ? 2 : 0,
    direction,
    ariaLabel: buildBarAriaLabel({
      fy: params.fy,
      metric: params.metric,
      display: params.display,
      isLoss,
      isLikelyAdjusted: params.isLikelyAdjusted,
      filedDisplay: params.filedDisplay,
      isCheckUnit: params.isCheckUnit,
      isRevised: params.isRevised,
      changeDisplay: params.changeDisplay,
    }),
  }
}

function findYearFindingId(
  findings: readonly Finding[],
  fy: string,
  kind: string,
): string | null {
  return (
    findings.find((f) => f.kind === kind && f.financialYears.includes(fy))
      ?.id ?? null
  )
}

export function buildChartModel(
  years: YearStoryRow[],
  findings: readonly Finding[] = [],
): FinancialChartsModel {
  const revenueValues: number[] = []
  const profitValues: number[] = []
  const flaggedUnitYears: string[] = []

  for (const row of years) {
    const accounts = row.accounts
    if (!accounts) continue
    if (accounts.isFlaggedUnitMistake) {
      flaggedUnitYears.push(row.financialYear)
    }
    if (
      accounts.status === 'valid' &&
      accounts.revenueRupees !== null &&
      accounts.profitRupees !== null
    ) {
      revenueValues.push(accounts.revenueRupees)
      profitValues.push(accounts.profitRupees)
    }
  }

  const revenueScale = computeNiceScale(revenueValues)
  const profitScale = computeNiceScale(profitValues)
  const hasAccounts = revenueValues.length > 0

  const chartYears: ChartYearColumn[] = years.map((row) => {
    const accounts = row.accounts
    if (!accounts) {
      const emptyBase = {
        fy: row.financialYear,
        valueRupees: null,
        display: 'No accounts',
        filedDisplay: null,
        changeDisplay: '—',
        isLikelyAdjusted: false,
        isCheckUnit: false,
        isRevised: false,
      }
      return {
        financialYear: row.financialYear,
        status: 'no_accounts',
        filingId: null,
        filingIndex: null,
        isRevised: false,
        isLikelyAdjusted: false,
        isCheckUnit: false,
        marginDisplay: null,
        findingMarkers: {
          unitMistakeId: null,
          revisedId: null,
          missingAccountsId: findYearFindingId(
            findings,
            row.financialYear,
            'missing_accounts',
          ),
          unreadableId: null,
        },
        revenue: makeBarDatum({
          ...emptyBase,
          metric: 'revenue',
          scale: revenueScale,
        }),
        profit: makeBarDatum({
          ...emptyBase,
          metric: 'profit',
          scale: profitScale,
        }),
      }
    }

    const isCheckUnit =
      accounts.isFlaggedUnitMistake && !accounts.isLikelyAdjusted
    const isUnreadable = accounts.status === 'unreadable_figures'

    return {
      financialYear: row.financialYear,
      status: isUnreadable ? 'unreadable_figures' : 'valid',
      filingId: accounts.filingId,
      filingIndex: accounts.filingIndex,
      isRevised: accounts.isRevised,
      isLikelyAdjusted: accounts.isLikelyAdjusted,
      isCheckUnit,
      marginDisplay: accounts.marginDisplay,
      findingMarkers: {
        unitMistakeId: accounts.isFlaggedUnitMistake
          ? findYearFindingId(findings, row.financialYear, 'unit_mistake')
          : null,
        revisedId: accounts.isRevised
          ? findYearFindingId(findings, row.financialYear, 'revised_accounts')
          : null,
        missingAccountsId: null,
        unreadableId: isUnreadable
          ? findYearFindingId(
              findings,
              row.financialYear,
              'unreadable_accounts_figures',
            )
          : null,
      },
      revenue: makeBarDatum({
        fy: row.financialYear,
        metric: 'revenue',
        valueRupees: accounts.revenueRupees,
        display: isUnreadable ? 'Figures unreadable' : accounts.revenueDisplay,
        filedDisplay: accounts.filedRevenueDisplay,
        changeDisplay:
          accounts.revenueChange.usesLikelyValue &&
          accounts.revenueChange.display !== '—'
            ? `${accounts.revenueChange.display} (likely figure)`
            : accounts.revenueChange.display,
        scale: revenueScale,
        isLikelyAdjusted: accounts.isLikelyAdjusted,
        isCheckUnit,
        isRevised: accounts.isRevised,
      }),
      profit: makeBarDatum({
        fy: row.financialYear,
        metric: 'profit',
        valueRupees: accounts.profitRupees,
        display: isUnreadable ? 'Figures unreadable' : accounts.profitDisplay,
        filedDisplay: accounts.filedProfitDisplay,
        changeDisplay:
          accounts.profitChange.usesLikelyValue &&
          accounts.profitChange.display !== '—'
            ? `${accounts.profitChange.display} (likely figure)`
            : accounts.profitChange.display,
        scale: profitScale,
        isLikelyAdjusted: accounts.isLikelyAdjusted,
        isCheckUnit,
        isRevised: accounts.isRevised,
      }),
    }
  })

  return {
    hasAccounts,
    years: chartYears,
    flaggedUnitYears,
    revenueScale,
    profitScale,
  }
}
