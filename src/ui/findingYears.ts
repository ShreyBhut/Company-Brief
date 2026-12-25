import { compareFinancialYears, parseFinancialYear } from '../domain/index.ts'

export function formatFindingYears(years: string[]): string | null {
  const unique = [...new Set(years)].sort(compareFinancialYears)
  if (unique.length === 0) return null
  if (unique.length === 1) return `FY ${unique[0]}`
  const first = unique[0]
  const last = unique[unique.length - 1]
  if (!first || !last) return null

  const parsed = unique.map(parseFinancialYear)
  const allParsed = parsed.every((p) => p !== null)
  const isConsecutive =
    allParsed &&
    parsed.every((p, idx) => {
      if (idx === 0) return true
      const prev = parsed[idx - 1]
      return p !== null && prev !== null && p.startYear - prev.startYear === 1
    })

  if (isConsecutive) {
    return `FY ${first} to ${last}`
  }
  return `${unique.length} years between FY ${first} and FY ${last}`
}
