export type DateInputFormat = 'iso' | 'dmy'

export type ParsedCalendarDate = {
  iso: string
  year: number
  month: number
  day: number
  format: DateInputFormat
}

export type ParsedFinancialYear = {
  fy: string
  startYear: number
  endYear: number
}

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

const LONG_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const DMY_DATE_RE = /^(\d{2})\/(\d{2})\/(\d{4})$/
const FY_RE = /^(\d{4})-(\d{2})$/

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

export function daysInMonth(year: number, month: number): number {
  switch (month) {
    case 2:
      return isLeapYear(year) ? 29 : 28
    case 4:
    case 6:
    case 9:
    case 11:
      return 30
    default:
      return 31
  }
}

function isValidCalendarParts(
  year: number,
  month: number,
  day: number,
): boolean {
  if (year < 1 || month < 1 || month > 12) return false
  return day >= 1 && day <= daysInMonth(year, month)
}

function formatIsoDate(year: number, month: number, day: number): string {
  const y = String(year).padStart(4, '0')
  const m = String(month).padStart(2, '0')
  const d = String(day).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseCalendarDate(raw: string): ParsedCalendarDate | null {
  const trimmed = raw.trim()

  const isoMatch = ISO_DATE_RE.exec(trimmed)
  if (isoMatch) {
    const year = Number(isoMatch[1])
    const month = Number(isoMatch[2])
    const day = Number(isoMatch[3])
    if (!isValidCalendarParts(year, month, day)) return null
    return {
      iso: formatIsoDate(year, month, day),
      year,
      month,
      day,
      format: 'iso',
    }
  }

  const dmyMatch = DMY_DATE_RE.exec(trimmed)
  if (dmyMatch) {
    const day = Number(dmyMatch[1])
    const month = Number(dmyMatch[2])
    const year = Number(dmyMatch[3])
    if (!isValidCalendarParts(year, month, day)) return null
    return {
      iso: formatIsoDate(year, month, day),
      year,
      month,
      day,
      format: 'dmy',
    }
  }

  return null
}

function requireIsoParts(iso: string): {
  year: number
  month: number
  day: number
} {
  const parsed = parseCalendarDate(iso)
  if (!parsed || parsed.format !== 'iso') {
    throw new Error(`Expected valid YYYY-MM-DD date, got "${iso}"`)
  }
  return { year: parsed.year, month: parsed.month, day: parsed.day }
}

export function formatDisplayDate(iso: string): string {
  const { year, month, day } = requireIsoParts(iso)
  const monthName = SHORT_MONTHS[month - 1]
  return `${day} ${monthName} ${year}`
}

export function formatMonthYear(
  iso: string,
  style: 'short' | 'long' = 'short',
): string {
  const { year, month } = requireIsoParts(iso)
  const monthName =
    style === 'long' ? LONG_MONTHS[month - 1] : SHORT_MONTHS[month - 1]
  return `${monthName} ${year}`
}

export function formatFinancialYear(startYear: number): string {
  const endTwoDigits = String((startYear + 1) % 100).padStart(2, '0')
  return `${startYear}-${endTwoDigits}`
}

export function parseFinancialYear(raw: string): ParsedFinancialYear | null {
  const trimmed = raw.trim()
  const match = FY_RE.exec(trimmed)
  if (!match) return null

  const startYear = Number(match[1])
  const endTwoDigits = Number(match[2])
  if (endTwoDigits !== (startYear + 1) % 100) return null

  return {
    fy: formatFinancialYear(startYear),
    startYear,
    endYear: startYear + 1,
  }
}

export function financialYearFromDate(iso: string): string {
  const { year, month } = requireIsoParts(iso)
  const startYear = month >= 4 ? year : year - 1
  return formatFinancialYear(startYear)
}

export function fyStartDate(fy: string): string {
  const parsed = parseFinancialYear(fy)
  if (!parsed) throw new Error(`Invalid financial year "${fy}"`)
  return `${String(parsed.startYear).padStart(4, '0')}-04-01`
}

export function fyEndDate(fy: string): string {
  const parsed = parseFinancialYear(fy)
  if (!parsed) throw new Error(`Invalid financial year "${fy}"`)
  return `${String(parsed.endYear).padStart(4, '0')}-03-31`
}

export function fyCutoffDate(fy: string): string {
  const parsed = parseFinancialYear(fy)
  if (!parsed) throw new Error(`Invalid financial year "${fy}"`)
  return `${String(parsed.endYear).padStart(4, '0')}-11-30`
}

export function compareFinancialYears(a: string, b: string): number {
  const parsedA = parseFinancialYear(a)
  const parsedB = parseFinancialYear(b)
  if (!parsedA || !parsedB) {
    throw new Error(`Cannot compare invalid financial years "${a}" and "${b}"`)
  }
  return parsedA.startYear - parsedB.startYear
}

export function listFinancialYears(firstFy: string, lastFy: string): string[] {
  const first = parseFinancialYear(firstFy)
  const last = parseFinancialYear(lastFy)
  if (!first || !last) {
    throw new Error(`Invalid financial year range "${firstFy}" to "${lastFy}"`)
  }
  const years: string[] = []
  for (let y = first.startYear; y <= last.startYear; y += 1) {
    years.push(formatFinancialYear(y))
  }
  return years
}
