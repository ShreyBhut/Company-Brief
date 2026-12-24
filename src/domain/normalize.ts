import {
  compareFinancialYears,
  listFinancialYears,
  type DateInputFormat,
} from './dates.ts'
import type { MoneyUnit } from './money.ts'
import type {
  AccountsFiling,
  AccountsYearSummary,
  AnnualReturnFiling,
  DuplicateGroup,
  IncorporationFiling,
  NormalizedContext,
  ParsedFiling,
  ParseSuccess,
  SameIdConflict,
} from './types.ts'

function canonicalValue(value: unknown): unknown {
  if (typeof value === 'string') {
    return value.trim().replace(/\s+/g, ' ')
  }
  if (typeof value === 'number') {
    return Object.is(value, -0) ? 0 : value
  }
  if (Array.isArray(value)) {
    return value.map(canonicalValue)
  }
  if (typeof value === 'object' && value !== null) {
    const record = value as Record<string, unknown>
    const sorted: Record<string, unknown> = {}
    for (const key of Object.keys(record).sort()) {
      sorted[key] = canonicalValue(record[key])
    }
    return sorted
  }
  return value
}

function canonicalFingerprint(filing: ParsedFiling): string {
  const normalizedBase: Record<string, unknown> = {
    ...filing.raw,
    filed: filing.filed,
  }
  if (filing.financialYear !== null) {
    normalizedBase.financial_year = filing.financialYear
  }
  return JSON.stringify(canonicalValue(normalizedBase))
}

function deduplicateFilings(filings: ParsedFiling[]): {
  deduplicated: ParsedFiling[]
  duplicateGroups: DuplicateGroup[]
  sameIdConflicts: SameIdConflict[]
} {
  const byId = new Map<string, ParsedFiling[]>()
  for (const filing of filings) {
    const existing = byId.get(filing.id)
    if (existing) {
      existing.push(filing)
    } else {
      byId.set(filing.id, [filing])
    }
  }

  const deduplicated: ParsedFiling[] = []
  const duplicateGroups: DuplicateGroup[] = []
  const sameIdConflicts: SameIdConflict[] = []

  for (const [id, group] of byId) {
    const byFingerprint = new Map<string, ParsedFiling[]>()
    for (const item of group) {
      const fp = canonicalFingerprint(item)
      const bucket = byFingerprint.get(fp)
      if (bucket) {
        bucket.push(item)
      } else {
        byFingerprint.set(fp, [item])
      }
    }

    const distinctKept: ParsedFiling[] = []
    for (const bucket of byFingerprint.values()) {
      const [kept, ...dropped] = bucket
      if (!kept) continue
      distinctKept.push(kept)
      deduplicated.push(kept)
      if (dropped.length > 0) {
        duplicateGroups.push({ id, kept, dropped })
      }
    }

    if (distinctKept.length > 1) {
      sameIdConflicts.push({ id, filings: distinctKept })
    }
  }

  deduplicated.sort((a, b) => a.index - b.index)
  return { deduplicated, duplicateGroups, sameIdConflicts }
}

function collectAccountsByYear(
  filings: ParsedFiling[],
): Map<string, AccountsYearSummary> {
  const grouped = new Map<string, AccountsFiling[]>()
  for (const filing of filings) {
    if (filing.kind !== 'accounts') continue
    const list = grouped.get(filing.financialYear)
    if (list) {
      list.push(filing)
    } else {
      grouped.set(filing.financialYear, [filing])
    }
  }

  const result = new Map<string, AccountsYearSummary>()
  const sortedYears = [...grouped.keys()].sort(compareFinancialYears)
  for (const fy of sortedYears) {
    const list = grouped.get(fy) ?? []
    const sorted = [...list].sort(
      (a, b) => a.filed.localeCompare(b.filed) || a.index - b.index,
    )
    const active = sorted[sorted.length - 1]
    if (!active) continue
    result.set(fy, {
      financialYear: fy,
      active,
      all: sorted,
      superseded: sorted.slice(0, -1),
    })
  }
  return result
}

function collectAnnualReturnsByYear(
  filings: ParsedFiling[],
): Map<string, AnnualReturnFiling[]> {
  const grouped = new Map<string, AnnualReturnFiling[]>()
  for (const filing of filings) {
    if (filing.kind !== 'annual_return') continue
    const list = grouped.get(filing.financialYear)
    if (list) {
      list.push(filing)
    } else {
      grouped.set(filing.financialYear, [filing])
    }
  }

  for (const list of grouped.values()) {
    list.sort((a, b) => a.filed.localeCompare(b.filed) || a.index - b.index)
  }
  return grouped
}

function buildYearTimeline(filings: ParsedFiling[]): string[] {
  if (filings.length === 0) return []
  const years = filings.map((f) => f.effectiveFinancialYear)
  years.sort(compareFinancialYears)
  const first = years[0]
  const last = years[years.length - 1]
  if (!first || !last) return []
  return listFinancialYears(first, last)
}

export function normalizeFilings(parsed: ParseSuccess): NormalizedContext {
  const dateFormatsSeenSet = new Set<DateInputFormat>()
  for (const filing of parsed.filings) {
    dateFormatsSeenSet.add(filing.dateFormat)
  }

  const { deduplicated, duplicateGroups, sameIdConflicts } = deduplicateFilings(
    parsed.filings,
  )

  const unitsSeenSet = new Set<MoneyUnit>()
  for (const filing of deduplicated) {
    if (filing.kind === 'accounts' && filing.accountsStatus === 'valid') {
      unitsSeenSet.add(filing.unit)
    }
  }

  let incorporation: IncorporationFiling | null = null
  const incorporations = deduplicated
    .filter((f): f is IncorporationFiling => f.kind === 'incorporation')
    .sort((a, b) => a.filed.localeCompare(b.filed) || a.index - b.index)
  if (incorporations[0]) {
    incorporation = incorporations[0]
  }

  const accountsByYear = collectAccountsByYear(deduplicated)
  const accountsYears = [...accountsByYear.keys()]
  const annualReturnsByYear = collectAnnualReturnsByYear(deduplicated)
  const allFinancialYears = buildYearTimeline(deduplicated)

  return {
    company: parsed.company,
    note: parsed.note,
    totalRecords: parsed.totalRecords,
    filings: deduplicated,
    invalidFilings: parsed.invalidFilings,
    duplicateGroups,
    sameIdConflicts,
    dateFormatsSeen: [...dateFormatsSeenSet],
    unitsSeen: [...unitsSeenSet],
    incorporation,
    accountsByYear,
    accountsYears,
    annualReturnsByYear,
    allFinancialYears,
  }
}
