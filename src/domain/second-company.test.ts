import { describe, expect, it } from 'vitest'
import banyanRaw from '../../tests/fixtures/banyan-textiles.json?raw'
import { analyzeFilings } from './index.ts'

const FIXED_TODAY = '2026-12-24'

describe('second made-up company fixture (Banyan Looms)', () => {
  it('analyzes a completely different company, years, IDs, and problem mix in likely view', () => {
    const res = analyzeFilings(banyanRaw, 'likely', FIXED_TODAY)
    expect(res.ok).toBe(true)
    if (!res.ok) throw new Error(res.error.message)

    const { story } = res
    expect(story.company).toBe('Banyan Looms Private Limited')
    expect(story.incorporatedDisplay).toBe('1 Apr 2019')
    expect(story.latestAccountsFy).toBe('2023-24')
    expect(story.totalRecords).toBe(17)
    expect(story.uniqueFilingsCount).toBe(16)
    expect(story.invalidFilings).toHaveLength(1)
    expect(story.invalidFilings[0]?.id).toBe('BT-16')

    // 1 April incorporation is a full first year, so growth measures from FY 2019-20 (₹40 L to ₹1.5 Cr = 3.8x)
    expect(story.headlines.growthSinceFirstFullYear).toMatchObject({
      status: 'computed',
      firstFullYearFy: '2019-20',
      latestFy: '2023-24',
      multipleDisplay: '3.8×',
      sinceNote: 'since FY 2019-20',
    })

    expect(story.years.map((y) => y.financialYear)).toEqual([
      '2019-20',
      '2020-21',
      '2021-22',
      '2022-23',
      '2023-24',
    ])

    const fy2020 = story.years.find((y) => y.financialYear === '2020-21')
    expect(fy2020?.accounts?.profitChange.display).toBe(
      'moved from profit to loss',
    )

    const fy2021 = story.years.find((y) => y.financialYear === '2021-22')
    expect(fy2021?.accounts?.isLikelyAdjusted).toBe(true)
    expect(fy2021?.accounts?.revenueDisplay).toBe('₹90 L')
    expect(fy2021?.accounts?.filedRevenueDisplay).toBe('₹90,000')
    expect(fy2021?.accounts?.profitChange.display).toBe(
      'moved from loss to profit',
    )

    const fy2023 = story.years.find((y) => y.financialYear === '2023-24')
    expect(
      fy2023?.events.some((e) =>
        e.summary.includes('Registered office shifted'),
      ),
    ).toBe(true)

    // Unrepaid loan stays outstanding; unmatched repayment is flagged
    expect(story.loans.outstanding).toHaveLength(1)
    expect(story.loans.outstanding[0]?.registration.id).toBe('BT-06')

    expect(story.findingsByGroup.check.map((f) => f.kind)).toEqual(
      expect.arrayContaining([
        'unit_mistake',
        'unmatched_loan_repayment',
        'same_id_conflict',
        'director_joined_twice',
      ]),
    )
    expect(story.findings.some((f) => f.kind === 'part_first_year')).toBe(false)

    const lateFinding = story.findings.find((f) => f.kind === 'late_accounts')
    expect(lateFinding?.financialYears).toEqual(['2021-22'])
    expect(lateFinding?.found).not.toContain('COVID-19')
  })

  it('marks comparisons against the flagged year as not comparable in filed view', () => {
    const res = analyzeFilings(banyanRaw, 'filed', FIXED_TODAY)
    expect(res.ok).toBe(true)
    if (!res.ok) throw new Error(res.error.message)

    const fy2021 = res.story.years.find((y) => y.financialYear === '2021-22')
    const fy2022 = res.story.years.find((y) => y.financialYear === '2022-23')
    expect(fy2021?.accounts?.revenueDisplay).toBe('₹90,000')
    expect(fy2021?.accounts?.revenueChange.display).toBe('not comparable')
    expect(fy2022?.accounts?.revenueChange.display).toBe('not comparable')
  })
})
