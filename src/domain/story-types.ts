import type { LoanAnalysis } from './checks/loan-dates.ts'
import type {
  Finding,
  InvalidFiling,
  ParsedFiling,
  StoryView,
} from './types.ts'

export type TimelineEventItem = {
  filingId: string
  filingIndex: number
  label: string
}

export type TimelineEvent = {
  filed: string
  filedDisplay: string
  kind:
    'incorporation' | 'director_change' | 'share_allotment' | 'loan' | 'other'
  summary: string
  filingIds: string[]
  items: TimelineEventItem[]
}

export type ShareholdersRange = {
  earliestFy: string
  earliestCount: number
  latestFy: string
  latestCount: number
  minCount: number
  maxCount: number
}

export type ShareAllotmentSummary = {
  filingId: string
  filed: string
  filedDisplay: string
  monthYearDisplay: string
  shares: number
  raisedInr: number
  raisedDisplay: string
}

export type RevenueChange = {
  status: 'computed' | 'not_comparable' | 'part_year' | 'none'
  pct: number | null
  display: string
  comparedToFy: string | null
  isAfterGap: boolean
  usesLikelyValue: boolean
}

export type ProfitChange = {
  status:
    | 'computed'
    | 'not_comparable'
    | 'part_year'
    | 'loss_to_profit'
    | 'profit_to_loss'
    | 'both_loss'
    | 'none'
  pct: number | null
  display: string
  comparedToFy: string | null
  isAfterGap: boolean
  usesLikelyValue: boolean
}

export type SupersededAccountsSummary = {
  filingId: string
  filingIndex: number
  filedDisplay: string
}

export type YearAccountsView = {
  status: 'valid' | 'unreadable_figures'
  filingId: string
  filingIndex: number
  filed: string
  filedDisplay: string
  isRevised: boolean
  supersededCount: number
  supersededFilings: SupersededAccountsSummary[]
  revisionSummary: string | null
  isFlaggedUnitMistake: boolean
  isLikelyAdjusted: boolean
  revenueRupees: number | null
  profitRupees: number | null
  filedRevenueRupees: number | null
  filedProfitRupees: number | null
  revenueDisplay: string
  filedRevenueDisplay: string | null
  profitDisplay: string
  filedProfitDisplay: string | null
  marginPct: number | null
  marginDisplay: string | null
  revenueChange: RevenueChange
  profitChange: ProfitChange
}

export type YearStoryRow = {
  financialYear: string
  accounts: YearAccountsView | null
  shareholders: {
    count: number
    filingId: string
    filingIndex: number
    filedDisplay: string
  } | null
  events: TimelineEvent[]
  findingIds: string[]
  findingKinds: string[]
}

export type HeadlineMetrics = {
  latestRevenue: {
    fy: string
    amountRupees: number
    amountDisplay: string
    filedAmountDisplay: string
    usesLikelyValue: boolean
    changeDisplay: string
    changeNote: string
    comparedToFy: string | null
  } | null
  latestProfit: {
    fy: string
    amountRupees: number
    amountDisplay: string
    filedAmountDisplay: string
    usesLikelyValue: boolean
    isLoss: boolean
  } | null
  growthSinceFirstFullYear: {
    status: 'computed' | 'not_comparable' | 'unavailable'
    firstFullYearFy: string | null
    latestFy: string | null
    multiple: number | null
    multipleDisplay: string | null
    sinceNote: string | null
  }
}

export type CompanyStory = {
  company: string
  note?: string
  view: StoryView
  today: string
  totalRecords: number
  uniqueFilingsCount: number
  invalidFilings: InvalidFiling[]
  incorporatedDisplay: string | null
  latestAccountsFy: string | null
  years: YearStoryRow[]
  headlines: HeadlineMetrics
  loans: LoanAnalysis
  shareholdersRange: ShareholdersRange | null
  shareAllotments: ShareAllotmentSummary[]
  findings: Finding[]
  findingsByGroup: {
    check: Finding[]
    handled: Finding[]
    context: Finding[]
  }
  storyHeadline: string
  storySentences: string[]
  filings: ParsedFiling[]
}
