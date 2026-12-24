import {
  compareFinancialYears,
  formatDisplayDate,
  formatMonthYear,
} from './dates.ts'
import { formatRupees } from './money.ts'
import type {
  ShareAllotmentSummary,
  ShareholdersRange,
  TimelineEvent,
} from './story-types.ts'
import type {
  DirectorChangeFiling,
  NormalizedContext,
  ParsedFiling,
  ShareAllotmentFiling,
} from './types.ts'

const INDIAN_INT_FORMAT = new Intl.NumberFormat('en-IN')

function summarizeDirectorGroup(group: DirectorChangeFiling[]): TimelineEvent {
  const filed = group[0]?.filed ?? ''
  const items = group.map((item) => ({
    filingId: item.id,
    filingIndex: item.index,
    label:
      item.kind === 'director_left'
        ? `${item.name} left`
        : `${item.name} joined`,
  }))
  return {
    filed,
    filedDisplay: formatDisplayDate(filed),
    kind: 'director_change',
    summary: `Director change: ${items.map((item) => item.label).join(', ')}`,
    filingIds: group.map((item) => item.id),
    items,
  }
}

function summarizeSingleEvent(filing: ParsedFiling): TimelineEvent | null {
  const filedDisplay = formatDisplayDate(filing.filed)
  const makeSingle = (
    kind: TimelineEvent['kind'],
    summary: string,
  ): TimelineEvent => ({
    filed: filing.filed,
    filedDisplay,
    kind,
    summary,
    filingIds: [filing.id],
    items: [
      {
        filingId: filing.id,
        filingIndex: filing.index,
        label: summary,
      },
    ],
  })

  switch (filing.kind) {
    case 'incorporation':
      return makeSingle(
        'incorporation',
        `Incorporated with ${formatRupees(filing.capitalInr)} share capital; directors: ${filing.directors.join(', ')}`,
      )
    case 'share_allotment':
      return makeSingle(
        'share_allotment',
        `Allotted ${INDIAN_INT_FORMAT.format(filing.shares)} shares, raising ${formatRupees(filing.raisedInr)}`,
      )
    case 'loan_registered':
      return makeSingle(
        'loan',
        `Registered ${formatRupees(filing.amountInr)} loan with ${filing.lender}`,
      )
    case 'loan_repaid':
      return makeSingle(
        'loan',
        `Repaid ${formatRupees(filing.amountInr)} loan with ${filing.lender}`,
      )
    case 'other':
      return makeSingle('other', `Other filing: ${filing.form}`)
    default:
      return null
  }
}

export function buildEventsByYear(
  filings: ParsedFiling[],
): Map<string, TimelineEvent[]> {
  const byYear = new Map<string, ParsedFiling[]>()
  for (const filing of filings) {
    if (filing.kind === 'accounts' || filing.kind === 'annual_return') continue
    const bucket = byYear.get(filing.effectiveFinancialYear)
    if (bucket) bucket.push(filing)
    else byYear.set(filing.effectiveFinancialYear, [filing])
  }

  const eventsByYear = new Map<string, TimelineEvent[]>()
  for (const [fy, items] of byYear) {
    const sorted = [...items].sort(
      (a, b) => a.filed.localeCompare(b.filed) || a.index - b.index,
    )
    const directorGroups = new Map<string, DirectorChangeFiling[]>()
    const events: TimelineEvent[] = []

    for (const item of sorted) {
      if (item.kind === 'director_left' || item.kind === 'director_joined') {
        const group = directorGroups.get(item.filed)
        if (group) group.push(item)
        else directorGroups.set(item.filed, [item])
      } else {
        const single = summarizeSingleEvent(item)
        if (single) events.push(single)
      }
    }

    for (const group of directorGroups.values()) {
      events.push(summarizeDirectorGroup(group))
    }

    events.sort((a, b) => a.filed.localeCompare(b.filed))
    eventsByYear.set(fy, events)
  }

  return eventsByYear
}

export function computeShareholdersRange(
  context: NormalizedContext,
): ShareholdersRange | null {
  const entries: { fy: string; count: number }[] = []
  const years = [...context.annualReturnsByYear.keys()].sort(
    compareFinancialYears,
  )
  for (const fy of years) {
    const list = context.annualReturnsByYear.get(fy) ?? []
    const latest = list[list.length - 1]
    if (latest) entries.push({ fy, count: latest.shareholders })
  }
  if (entries.length === 0) return null

  const first = entries[0]
  const last = entries[entries.length - 1]
  if (!first || !last) return null
  const counts = entries.map((e) => e.count)

  return {
    earliestFy: first.fy,
    earliestCount: first.count,
    latestFy: last.fy,
    latestCount: last.count,
    minCount: Math.min(...counts),
    maxCount: Math.max(...counts),
  }
}

export function collectShareAllotments(
  filings: ParsedFiling[],
): ShareAllotmentSummary[] {
  return filings
    .filter((f): f is ShareAllotmentFiling => f.kind === 'share_allotment')
    .sort((a, b) => a.filed.localeCompare(b.filed) || a.index - b.index)
    .map((f) => ({
      filingId: f.id,
      filed: f.filed,
      filedDisplay: formatDisplayDate(f.filed),
      monthYearDisplay: formatMonthYear(f.filed),
      shares: f.shares,
      raisedInr: f.raisedInr,
      raisedDisplay: formatRupees(f.raisedInr),
    }))
}
