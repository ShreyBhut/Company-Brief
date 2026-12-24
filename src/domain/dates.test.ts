import { describe, expect, it } from 'vitest'
import {
  compareFinancialYears,
  financialYearFromDate,
  formatDisplayDate,
  formatMonthYear,
  fyCutoffDate,
  fyEndDate,
  fyStartDate,
  listFinancialYears,
  parseCalendarDate,
  parseFinancialYear,
} from './dates.ts'

describe('parseCalendarDate', () => {
  it('parses YYYY-MM-DD dates with source format iso', () => {
    expect(parseCalendarDate('2016-07-11')).toEqual({
      iso: '2016-07-11',
      year: 2016,
      month: 7,
      day: 11,
      format: 'iso',
    })
  })

  it('parses Indian DD/MM/YYYY dates into ISO calendar dates with format dmy', () => {
    expect(parseCalendarDate('29/10/2019')).toEqual({
      iso: '2019-10-29',
      year: 2019,
      month: 10,
      day: 29,
      format: 'dmy',
    })
  })

  it('trims surrounding whitespace', () => {
    expect(parseCalendarDate('  02/12/2020  ')?.iso).toBe('2020-12-02')
  })

  it('rejects impossible calendar dates instead of rolling over', () => {
    expect(parseCalendarDate('31/02/2020')).toBeNull()
    expect(parseCalendarDate('2020-02-31')).toBeNull()
    expect(parseCalendarDate('29/02/2019')).toBeNull()
    expect(parseCalendarDate('31/04/2021')).toBeNull()
    expect(parseCalendarDate('2021-13-01')).toBeNull()
    expect(parseCalendarDate('2021-00-10')).toBeNull()
    expect(parseCalendarDate('00/05/2021')).toBeNull()
  })

  it('accepts leap day in leap years including 2000 and rejects 1900', () => {
    expect(parseCalendarDate('29/02/2020')?.iso).toBe('2020-02-29')
    expect(parseCalendarDate('2000-02-29')?.iso).toBe('2000-02-29')
    expect(parseCalendarDate('1900-02-29')).toBeNull()
  })

  it('rejects US MM/DD/YYYY ambiguous or invalid strings like 10/29/2019', () => {
    expect(parseCalendarDate('10/29/2019')).toBeNull()
    expect(parseCalendarDate('not-a-date')).toBeNull()
    expect(parseCalendarDate('')).toBeNull()
  })
})

describe('date display formatting', () => {
  it('formats calendar dates as D Mon YYYY without timezone shifts', () => {
    expect(formatDisplayDate('2016-07-11')).toBe('11 Jul 2016')
    expect(formatDisplayDate('2020-12-02')).toBe('2 Dec 2020')
    expect(formatDisplayDate('2019-02-01')).toBe('1 Feb 2019')
  })

  it('formats month and year cleanly', () => {
    expect(formatMonthYear('2019-02-15')).toBe('Feb 2019')
    expect(formatMonthYear('2016-07-11', 'long')).toBe('July 2016')
  })
})

describe('financial year helpers', () => {
  it('derives FY using 1 April to 31 March boundaries', () => {
    expect(financialYearFromDate('2016-04-01')).toBe('2016-17')
    expect(financialYearFromDate('2016-07-11')).toBe('2016-17')
    expect(financialYearFromDate('2019-02-15')).toBe('2018-19')
    expect(financialYearFromDate('2019-03-31')).toBe('2018-19')
    expect(financialYearFromDate('2020-12-02')).toBe('2020-21')
    expect(financialYearFromDate('1999-05-01')).toBe('1999-00')
    expect(financialYearFromDate('2000-01-15')).toBe('1999-00')
  })

  it('parses and validates FY strings including century rollovers', () => {
    expect(parseFinancialYear('2016-17')).toEqual({
      fy: '2016-17',
      startYear: 2016,
      endYear: 2017,
    })
    expect(parseFinancialYear('1999-00')).toEqual({
      fy: '1999-00',
      startYear: 1999,
      endYear: 2000,
    })
    expect(parseFinancialYear('2016-18')).toBeNull()
    expect(parseFinancialYear('2016-2017')).toBeNull()
  })

  it('computes start, end, and 30 November cutoff dates for an FY', () => {
    expect(fyStartDate('2016-17')).toBe('2016-04-01')
    expect(fyEndDate('2016-17')).toBe('2017-03-31')
    expect(fyCutoffDate('2019-20')).toBe('2020-11-30')
    expect(fyCutoffDate('2024-25')).toBe('2025-11-30')
  })

  it('lists contiguous financial years and compares FYs', () => {
    expect(listFinancialYears('2016-17', '2019-20')).toEqual([
      '2016-17',
      '2017-18',
      '2018-19',
      '2019-20',
    ])
    expect(compareFinancialYears('2016-17', '2020-21')).toBeLessThan(0)
    expect(compareFinancialYears('2020-21', '2020-21')).toBe(0)
  })
})
