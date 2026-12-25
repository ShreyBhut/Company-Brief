import { isPartFirstAccountsYear } from './checks/part-first-year.ts'
import type { UnitMistake } from './checks/unit-mistake.ts'
import { parseFinancialYear } from './dates.ts'
import { formatRupees, formatSignedPercent } from './money.ts'
import type {
  HeadlineMetrics,
  ProfitChange,
  RevenueChange,
  YearStoryRow,
} from './story-types.ts'
import type {
  NormalizedContext,
  StoryView,
  ValidAccountsFiling,
} from './types.ts'

export type ResolvedAccountsFigures = {
  fy: string
  filing: ValidAccountsFiling
  revenueRupees: number
  profitRupees: number
  isFlagged: boolean
  isLikelyAdjusted: boolean
  comparable: boolean
}

export function resolveFigures(
  filing: ValidAccountsFiling,
  mistake: UnitMistake | undefined,
  view: StoryView,
): ResolvedAccountsFigures {
  const isFlagged = mistake !== undefined
  const hasSuggestion =
    mistake !== undefined &&
    mistake.suggestedRevenueRupees !== null &&
    mistake.suggestedProfitRupees !== null
  const isLikelyAdjusted = view === 'likely' && hasSuggestion

  const revenueRupees =
    isLikelyAdjusted && mistake && mistake.suggestedRevenueRupees !== null
      ? mistake.suggestedRevenueRupees
      : filing.revenueRupees
  const profitRupees =
    isLikelyAdjusted && mistake && mistake.suggestedProfitRupees !== null
      ? mistake.suggestedProfitRupees
      : filing.profitRupees

  return {
    fy: filing.financialYear,
    filing,
    revenueRupees,
    profitRupees,
    isFlagged,
    isLikelyAdjusted,
    comparable: !isFlagged || isLikelyAdjusted,
  }
}

function hasYearGap(currFy: string, prevFy: string): boolean {
  const curr = parseFinancialYear(currFy)
  const prev = parseFinancialYear(prevFy)
  if (!curr || !prev) return false
  return curr.startYear - prev.startYear > 1
}

export function computeRevenueChange(
  curr: ResolvedAccountsFigures,
  prev: ResolvedAccountsFigures | null,
  prevIsPartYear = false,
): RevenueChange {
  if (!prev) {
    return {
      status: 'none',
      pct: null,
      display: '—',
      comparedToFy: null,
      isAfterGap: false,
      usesLikelyValue: false,
    }
  }
  const isAfterGap = hasYearGap(curr.fy, prev.fy)
  if (prevIsPartYear) {
    return {
      status: 'part_year',
      pct: null,
      display: `Not compared: FY ${prev.fy} was a part year`,
      comparedToFy: prev.fy,
      isAfterGap,
      usesLikelyValue: false,
    }
  }
  if (!curr.comparable || !prev.comparable || prev.revenueRupees <= 0) {
    return {
      status: 'not_comparable',
      pct: null,
      display: 'not comparable',
      comparedToFy: prev.fy,
      isAfterGap,
      usesLikelyValue: false,
    }
  }
  const pct =
    ((curr.revenueRupees - prev.revenueRupees) / prev.revenueRupees) * 100
  return {
    status: 'computed',
    pct,
    display: formatSignedPercent(pct, 0),
    comparedToFy: prev.fy,
    isAfterGap,
    usesLikelyValue: curr.isLikelyAdjusted || prev.isLikelyAdjusted,
  }
}

export function computeProfitChange(
  curr: ResolvedAccountsFigures,
  prev: ResolvedAccountsFigures | null,
  prevIsPartYear = false,
): ProfitChange {
  if (!prev) {
    return {
      status: 'none',
      pct: null,
      display: '—',
      comparedToFy: null,
      isAfterGap: false,
      usesLikelyValue: false,
    }
  }
  const isAfterGap = hasYearGap(curr.fy, prev.fy)
  if (!curr.comparable || !prev.comparable) {
    return {
      status: 'not_comparable',
      pct: null,
      display: 'not comparable',
      comparedToFy: prev.fy,
      isAfterGap,
      usesLikelyValue: false,
    }
  }
  const usesLikelyValue = curr.isLikelyAdjusted || prev.isLikelyAdjusted
  if (prevIsPartYear) {
    return {
      status: 'part_year',
      pct: null,
      display: `Not compared: FY ${prev.fy} was a part year`,
      comparedToFy: prev.fy,
      isAfterGap,
      usesLikelyValue: false,
    }
  }
  if (prev.profitRupees < 0 && curr.profitRupees > 0) {
    return {
      status: 'loss_to_profit',
      pct: null,
      display: 'moved from loss to profit',
      comparedToFy: prev.fy,
      isAfterGap,
      usesLikelyValue,
    }
  }
  if (prev.profitRupees > 0 && curr.profitRupees < 0) {
    return {
      status: 'profit_to_loss',
      pct: null,
      display: 'moved from profit to loss',
      comparedToFy: prev.fy,
      isAfterGap,
      usesLikelyValue,
    }
  }
  if (prev.profitRupees <= 0) {
    return {
      status: 'both_loss',
      pct: null,
      display:
        curr.profitRupees > prev.profitRupees
          ? 'loss narrowed'
          : 'loss widened',
      comparedToFy: prev.fy,
      isAfterGap,
      usesLikelyValue,
    }
  }
  const pct =
    ((curr.profitRupees - prev.profitRupees) / prev.profitRupees) * 100
  return {
    status: 'computed',
    pct,
    display: formatSignedPercent(pct, 0),
    comparedToFy: prev.fy,
    isAfterGap,
    usesLikelyValue,
  }
}

export function computeHeadlines(
  context: NormalizedContext,
  resolvedList: ResolvedAccountsFigures[],
  yearRows: YearStoryRow[],
): HeadlineMetrics {
  const latest = resolvedList[resolvedList.length - 1] ?? null
  const prevToLatest =
    resolvedList.length >= 2
      ? (resolvedList[resolvedList.length - 2] ?? null)
      : null

  const latestRow = latest
    ? yearRows.find((r) => r.financialYear === latest.fy)
    : undefined

  let latestRevenue: HeadlineMetrics['latestRevenue'] = null
  if (latest) {
    const revChange = latestRow?.accounts?.revenueChange
    const changeDisplay = revChange?.display ?? '—'
    const usesLikelyValue =
      latest.isLikelyAdjusted || (prevToLatest?.isLikelyAdjusted ?? false)

    let changeNote = `FY ${latest.fy}`
    if (revChange?.status === 'part_year') {
      changeNote = revChange.display
    } else if (revChange?.status === 'not_comparable') {
      const unitMistakeFy =
        latest.isFlagged && !latest.isLikelyAdjusted
          ? latest.fy
          : prevToLatest &&
              prevToLatest.isFlagged &&
              !prevToLatest.isLikelyAdjusted
            ? prevToLatest.fy
            : null
      changeNote = unitMistakeFy
        ? `Not comparable: check the FY ${unitMistakeFy} unit`
        : prevToLatest
          ? `not comparable vs FY ${prevToLatest.fy}`
          : 'not comparable'
    } else if (prevToLatest) {
      changeNote = `${changeDisplay} vs FY ${prevToLatest.fy}${usesLikelyValue ? ' (likely figure)' : ''}`
    }

    latestRevenue = {
      fy: latest.fy,
      amountRupees: latest.revenueRupees,
      amountDisplay: formatRupees(latest.revenueRupees),
      filedAmountDisplay: formatRupees(latest.filing.revenueRupees),
      usesLikelyValue,
      changeDisplay,
      changeNote,
      comparedToFy: prevToLatest?.fy ?? null,
    }
  }

  const latestProfit = latest
    ? {
        fy: latest.fy,
        amountRupees: latest.profitRupees,
        amountDisplay: formatRupees(latest.profitRupees),
        filedAmountDisplay: formatRupees(latest.filing.profitRupees),
        usesLikelyValue: latest.isLikelyAdjusted,
        isLoss: latest.profitRupees < 0,
      }
    : null

  const skipFirst = isPartFirstAccountsYear(context)
  const firstAccountsFy = context.accountsYears[0]
  const firstFull =
    resolvedList.find((item) => !skipFirst || item.fy !== firstAccountsFy) ??
    null

  let growthSinceFirstFullYear: HeadlineMetrics['growthSinceFirstFullYear'] = {
    status: 'unavailable',
    firstFullYearFy: firstFull?.fy ?? null,
    latestFy: latest?.fy ?? null,
    multiple: null,
    multipleDisplay: null,
    sinceNote: null,
  }

  if (firstFull && latest && firstFull.fy !== latest.fy) {
    const sinceNote = skipFirst
      ? `since FY ${firstFull.fy}, its first full year`
      : `since FY ${firstFull.fy}`
    if (
      !firstFull.comparable ||
      !latest.comparable ||
      firstFull.revenueRupees <= 0
    ) {
      growthSinceFirstFullYear = {
        status: 'not_comparable',
        firstFullYearFy: firstFull.fy,
        latestFy: latest.fy,
        multiple: null,
        multipleDisplay: 'not comparable',
        sinceNote,
      }
    } else {
      const multiple =
        Math.round((latest.revenueRupees / firstFull.revenueRupees) * 10) / 10
      growthSinceFirstFullYear = {
        status: 'computed',
        firstFullYearFy: firstFull.fy,
        latestFy: latest.fy,
        multiple,
        multipleDisplay: `${multiple}×`,
        sinceNote,
      }
    }
  }

  return { latestRevenue, latestProfit, growthSinceFirstFullYear }
}
