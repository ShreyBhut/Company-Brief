import { runChecks } from './checks/index.ts'
import { analyzeLoans } from './checks/loan-dates.ts'
import { isPartFirstAccountsYear } from './checks/part-first-year.ts'
import { getRevisionDelta } from './checks/revised-accounts.ts'
import { detectUnitMistakes } from './checks/unit-mistake.ts'
import { formatDisplayDate } from './dates.ts'
import { formatPercent, formatRupees, formatSignedRupees } from './money.ts'
import {
  buildEventsByYear,
  collectShareAllotments,
  computeShareholdersRange,
} from './story-events.ts'
import {
  computeHeadlines,
  computeProfitChange,
  computeRevenueChange,
  resolveFigures,
  type ResolvedAccountsFigures,
} from './story-metrics.ts'
import { buildStoryNarrative } from './story-narrative.ts'
import type {
  CompanyStory,
  YearAccountsView,
  YearStoryRow,
} from './story-types.ts'
import type {
  AccountsYearSummary,
  NormalizedContext,
  StoryView,
} from './types.ts'

export const DEFAULT_VIEW: StoryView = 'likely'
export type * from './story-types.ts'

function buildYearAccountsView(
  summary: AccountsYearSummary,
  resolved: ResolvedAccountsFigures | undefined,
  prevResolved: ResolvedAccountsFigures | null,
  prevIsPartYear: boolean,
): YearAccountsView | null {
  const delta = getRevisionDelta(summary)
  const revisionSummary =
    delta &&
    delta.revenueDeltaRupees !== null &&
    delta.profitDeltaRupees !== null
      ? `revenue ${formatSignedRupees(delta.revenueDeltaRupees)}, profit ${formatSignedRupees(delta.profitDeltaRupees)}`
      : null
  const supersededFilings = summary.superseded.map((item) => ({
    filingId: item.id,
    filingIndex: item.index,
    filedDisplay: formatDisplayDate(item.filed),
  }))

  if (summary.active.accountsStatus === 'unreadable_figures') {
    return {
      status: 'unreadable_figures',
      filingId: summary.active.id,
      filingIndex: summary.active.index,
      filed: summary.active.filed,
      filedDisplay: formatDisplayDate(summary.active.filed),
      isRevised: summary.superseded.length > 0,
      supersededCount: summary.superseded.length,
      supersededFilings,
      revisionSummary,
      isFlaggedUnitMistake: false,
      isLikelyAdjusted: false,
      revenueRupees: null,
      profitRupees: null,
      filedRevenueRupees: null,
      filedProfitRupees: null,
      revenueDisplay: 'unreadable',
      filedRevenueDisplay: null,
      profitDisplay: 'unreadable',
      filedProfitDisplay: null,
      marginPct: null,
      marginDisplay: null,
      revenueChange: {
        status: 'none',
        pct: null,
        display: '—',
        comparedToFy: null,
        isAfterGap: false,
        usesLikelyValue: false,
      },
      profitChange: {
        status: 'none',
        pct: null,
        display: '—',
        comparedToFy: null,
        isAfterGap: false,
        usesLikelyValue: false,
      },
    }
  }

  if (!resolved) return null
  const marginPct =
    resolved.revenueRupees > 0
      ? (resolved.profitRupees / resolved.revenueRupees) * 100
      : null

  return {
    status: 'valid',
    filingId: resolved.filing.id,
    filingIndex: resolved.filing.index,
    filed: resolved.filing.filed,
    filedDisplay: formatDisplayDate(resolved.filing.filed),
    isRevised: summary.superseded.length > 0,
    supersededCount: summary.superseded.length,
    supersededFilings,
    revisionSummary,
    isFlaggedUnitMistake: resolved.isFlagged,
    isLikelyAdjusted: resolved.isLikelyAdjusted,
    revenueRupees: resolved.revenueRupees,
    profitRupees: resolved.profitRupees,
    filedRevenueRupees: resolved.filing.revenueRupees,
    filedProfitRupees: resolved.filing.profitRupees,
    revenueDisplay: formatRupees(resolved.revenueRupees),
    filedRevenueDisplay: formatRupees(resolved.filing.revenueRupees),
    profitDisplay: formatRupees(resolved.profitRupees),
    filedProfitDisplay: formatRupees(resolved.filing.profitRupees),
    marginPct,
    marginDisplay: marginPct !== null ? formatPercent(marginPct, 1) : null,
    revenueChange: computeRevenueChange(resolved, prevResolved, prevIsPartYear),
    profitChange: computeProfitChange(resolved, prevResolved, prevIsPartYear),
  }
}

export function buildStory(
  context: NormalizedContext,
  view: StoryView,
  today: string,
): CompanyStory {
  const findings = runChecks(context, today, view)
  const mistakes = detectUnitMistakes(context)
  const eventsByYear = buildEventsByYear(context.filings)
  const loans = analyzeLoans(context.filings)
  const shareholdersRange = computeShareholdersRange(context)
  const shareAllotments = collectShareAllotments(context.filings)
  const skipFirst = isPartFirstAccountsYear(context)
  const firstAccountsFy = context.accountsYears[0]

  const resolvedByFy = new Map<string, ResolvedAccountsFigures>()
  const resolvedList: ResolvedAccountsFigures[] = []
  for (const fy of context.accountsYears) {
    const summary = context.accountsByYear.get(fy)
    if (!summary || summary.active.accountsStatus !== 'valid') continue
    const resolved = resolveFigures(summary.active, mistakes.get(fy), view)
    resolvedByFy.set(fy, resolved)
    resolvedList.push(resolved)
  }

  const years: YearStoryRow[] = []
  let prevResolved: ResolvedAccountsFigures | null = null
  for (const fy of context.allFinancialYears) {
    const summary = context.accountsByYear.get(fy)
    const arList = context.annualReturnsByYear.get(fy) ?? []
    const latestAr = arList[arList.length - 1]
    const resolved = resolvedByFy.get(fy)
    const prevIsPartYear =
      skipFirst && prevResolved !== null && prevResolved.fy === firstAccountsFy
    const accounts = summary
      ? buildYearAccountsView(summary, resolved, prevResolved, prevIsPartYear)
      : null
    if (resolved) prevResolved = resolved

    const fyFindings = findings.filter((f) => f.financialYears.includes(fy))
    years.push({
      financialYear: fy,
      accounts,
      shareholders: latestAr
        ? {
            count: latestAr.shareholders,
            filingId: latestAr.id,
            filingIndex: latestAr.index,
            filedDisplay: formatDisplayDate(latestAr.filed),
          }
        : null,
      events: eventsByYear.get(fy) ?? [],
      findingIds: fyFindings.map((f) => f.id),
      findingKinds: fyFindings.map((f) => f.kind),
    })
  }

  const headlines = computeHeadlines(context, resolvedList, years)
  const findingsByGroup = {
    check: findings.filter((f) => f.group === 'check'),
    handled: findings.filter((f) => f.group === 'handled'),
    context: findings.filter((f) => f.group === 'context'),
  }

  const firstFull =
    resolvedList.find((item) => !skipFirst || item.fy !== firstAccountsFy) ??
    null
  const latestResolved = resolvedList[resolvedList.length - 1] ?? null
  const lossYears = resolvedList
    .filter((r) => r.profitRupees < 0)
    .map((r) => r.fy)

  const narrative = buildStoryNarrative({
    totalFilings: context.filings.length,
    incorporationDate: context.incorporation?.filed ?? null,
    isPartFirstYear: skipFirst,
    firstFullYear: firstFull
      ? {
          fy: firstFull.fy,
          revenueRupees: firstFull.revenueRupees,
          revenueDisplay: formatRupees(firstFull.revenueRupees),
        }
      : null,
    latestAccounts: latestResolved
      ? {
          fy: latestResolved.fy,
          revenueRupees: latestResolved.revenueRupees,
          revenueDisplay: formatRupees(latestResolved.revenueRupees),
        }
      : null,
    lossYears,
    totalAccountsYears: resolvedList.length,
    shareAllotments,
    loansCount: loans.registrations.length,
    totalLoansInr: loans.registrations.reduce((s, r) => s + r.amountInr, 0),
  })

  return {
    company: context.company,
    note: context.note,
    view,
    today,
    totalRecords: context.totalRecords,
    uniqueFilingsCount: context.filings.length,
    invalidFilings: context.invalidFilings,
    incorporatedDisplay: context.incorporation
      ? formatDisplayDate(context.incorporation.filed)
      : null,
    latestAccountsFy:
      context.accountsYears[context.accountsYears.length - 1] ?? null,
    years,
    headlines,
    loans,
    shareholdersRange,
    shareAllotments,
    findings,
    findingsByGroup,
    storyHeadline: narrative.headline,
    storySentences: narrative.sentences,
    filings: context.filings,
  }
}
