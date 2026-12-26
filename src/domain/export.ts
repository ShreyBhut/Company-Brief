import type { CompanyStory, YearAccountsView } from './story-types.ts'
import type { ParsedFiling } from './types.ts'

export type CleanedExportFiling = Record<string, unknown>

function serializeFiling(
  filing: ParsedFiling,
  accountsByIndex: Map<number, YearAccountsView>,
): CleanedExportFiling {
  const base: CleanedExportFiling = {
    id: filing.id,
    form: filing.form,
    filed: filing.filed,
    filed_raw: filing.filedRaw,
    financial_year: filing.financialYear,
    effective_financial_year: filing.effectiveFinancialYear,
  }

  switch (filing.kind) {
    case 'incorporation':
      return {
        ...base,
        directors: filing.directors,
        capital_inr: filing.capitalInr,
      }
    case 'accounts': {
      if (filing.accountsStatus === 'unreadable_figures') {
        return {
          ...base,
          accounts_status: filing.accountsStatus,
          unreadable_reasons: filing.unreadableReasons,
          filed_unit: filing.rawUnit ?? null,
          filed_revenue: filing.rawRevenue ?? null,
          filed_profit: filing.rawProfit ?? null,
          ...(filing.note ? { note: filing.note } : {}),
        }
      }
      const activeView = accountsByIndex.get(filing.index)
      const isLikelyAdjusted = activeView?.isLikelyAdjusted ?? false
      return {
        ...base,
        accounts_status: filing.accountsStatus,
        filed_unit: filing.unit,
        filed_revenue: filing.revenue,
        filed_profit: filing.profit,
        filed_revenue_rupees: filing.revenueRupees,
        filed_profit_rupees: filing.profitRupees,
        ...(isLikelyAdjusted && activeView
          ? {
              likely_revenue_rupees: activeView.revenueRupees,
              likely_profit_rupees: activeView.profitRupees,
            }
          : {}),
        ...(filing.note ? { note: filing.note } : {}),
      }
    }
    case 'annual_return':
      return { ...base, shareholders: filing.shareholders }
    case 'share_allotment':
      return { ...base, shares: filing.shares, raised_inr: filing.raisedInr }
    case 'loan_registered':
    case 'loan_repaid':
      return { ...base, lender: filing.lender, amount_inr: filing.amountInr }
    case 'director_joined':
    case 'director_left':
      return { ...base, name: filing.name }
    case 'other':
      return { ...base, raw: filing.raw }
  }
}

export function buildCleanedExport(
  story: CompanyStory,
): Record<string, unknown> {
  const accountsByIndex = new Map<number, YearAccountsView>()
  for (const row of story.years) {
    if (row.accounts) {
      accountsByIndex.set(row.accounts.filingIndex, row.accounts)
    }
  }

  return {
    company: story.company,
    note: story.note ?? null,
    view: story.view,
    view_note:
      story.view === 'likely'
        ? 'Likely figures: applies suggested unit adjustments where flagged, with filed values kept alongside.'
        : 'As filed: keeps exact filed amounts without unit adjustments.',
    as_of: story.today,
    incorporated: story.incorporatedDisplay,
    latest_accounts_fy: story.latestAccountsFy,
    summary: {
      total_records: story.totalRecords,
      unique_filings: story.uniqueFilingsCount,
      invalid_filings_count: story.invalidFilings.length,
      story_headline: story.storyHeadline,
      story_sentences: story.storySentences,
      headlines: story.headlines,
    },
    years: story.years.map((row) => ({
      financial_year: row.financialYear,
      accounts: row.accounts
        ? {
            status: row.accounts.status,
            filing_id: row.accounts.filingId,
            filed: row.accounts.filed,
            is_revised: row.accounts.isRevised,
            revision_summary: row.accounts.revisionSummary,
            is_flagged_unit_mistake: row.accounts.isFlaggedUnitMistake,
            is_likely_adjusted: row.accounts.isLikelyAdjusted,
            revenue_rupees: row.accounts.revenueRupees,
            revenue_display: row.accounts.revenueDisplay,
            filed_revenue_rupees: row.accounts.filedRevenueRupees,
            filed_revenue_display: row.accounts.filedRevenueDisplay,
            profit_rupees: row.accounts.profitRupees,
            profit_display: row.accounts.profitDisplay,
            filed_profit_rupees: row.accounts.filedProfitRupees,
            filed_profit_display: row.accounts.filedProfitDisplay,
            margin_pct: row.accounts.marginPct,
            revenue_change: row.accounts.revenueChange.display,
            revenue_compared_to_fy: row.accounts.revenueChange.comparedToFy,
            profit_change: row.accounts.profitChange.display,
            profit_compared_to_fy: row.accounts.profitChange.comparedToFy,
          }
        : null,
      shareholders: row.shareholders
        ? {
            count: row.shareholders.count,
            filing_id: row.shareholders.filingId,
            filed: row.shareholders.filedDisplay,
          }
        : null,
      events: row.events.map((e) => ({
        filed: e.filed,
        kind: e.kind,
        summary: e.summary,
        filing_ids: e.filingIds,
      })),
    })),
    findings: story.findings.map((f) => ({
      id: f.id,
      group: f.group,
      kind: f.kind,
      title: f.title,
      found: f.found,
      did: f.did,
      verify: f.verify ?? null,
      filing_ids: f.filingIds,
      financial_years: f.financialYears,
    })),
    invalid_filings: story.invalidFilings,
    cleaned_filings: story.filings.map((f) =>
      serializeFiling(f, accountsByIndex),
    ),
  }
}

export function formatCleanedExportJson(story: CompanyStory): string {
  return `${JSON.stringify(buildCleanedExport(story), null, 2)}\n`
}
