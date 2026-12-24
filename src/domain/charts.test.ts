import { describe, expect, it } from 'vitest'
import sampleRaw from '../data/filings.json?raw'
import { analyzeFilings, buildChartModel, computeNiceScale } from './index.ts'

const FIXED_TODAY = '2026-12-24'

describe('computeNiceScale', () => {
  it('always includes zero for positive-only, negative-only, and mixed values', () => {
    const pos = computeNiceScale([1_840_000, 112_500_000])
    expect(pos.minRupees).toBe(0)
    expect(pos.maxRupees).toBeGreaterThanOrEqual(112_500_000)
    expect(pos.zeroFromLeftPct).toBe(0)
    expect(pos.zeroFromTopPct).toBe(100)
    expect(pos.ticks.some((t) => t.isZero)).toBe(true)

    const neg = computeNiceScale([-2_260_000, -310_000])
    expect(neg.minRupees).toBeLessThanOrEqual(-2_260_000)
    expect(neg.maxRupees).toBe(0)
    expect(neg.zeroFromLeftPct).toBe(100)
    expect(neg.zeroFromTopPct).toBe(0)
    expect(neg.ticks.some((t) => t.isZero)).toBe(true)

    const mixed = computeNiceScale([-2_260_000, 10_200_000])
    expect(mixed.minRupees).toBeLessThan(0)
    expect(mixed.maxRupees).toBeGreaterThan(0)
    expect(mixed.zeroFromLeftPct).toBeGreaterThan(0)
    expect(mixed.zeroFromLeftPct).toBeLessThan(100)
    expect(mixed.ticks.some((t) => t.isZero)).toBe(true)
  })
})

describe('buildChartModel', () => {
  it('builds sample revenue and profit models in likely view with no percentage floor and 2px minimum for non-zero', () => {
    const res = analyzeFilings(sampleRaw, 'likely', FIXED_TODAY)
    expect(res.ok).toBe(true)
    if (!res.ok) throw new Error(res.error.message)

    const model = buildChartModel(res.story.years, res.story.findings)
    expect(model.hasAccounts).toBe(true)
    expect(model.flaggedUnitYears).toEqual(['2023-24'])
    expect(model.years).toHaveLength(9)

    // Different scales for revenue and profit
    expect(model.revenueScale.maxRupees).toBeGreaterThan(
      model.profitScale.maxRupees,
    )
    expect(model.revenueScale.minRupees).toBe(0)
    expect(model.profitScale.minRupees).toBeLessThan(0)

    // FY 2016-17 small revenue uses exact percentage (no artificial percentage floor) and 2px min
    const fy2016 = model.years.find((y) => y.financialYear === '2016-17')
    expect(fy2016?.revenue.display).toBe('₹18.4 L')
    expect(fy2016?.revenue.barPct).toBeCloseTo(
      (1_840_000 / model.revenueScale.spanRupees) * 100,
      5,
    )
    expect(fy2016?.revenue.hasBar).toBe(true)
    expect(fy2016?.revenue.minBarPx).toBe(2)
    expect(fy2016?.profit.isLoss).toBe(true)
    expect(fy2016?.profit.direction).toBe('negative')
    expect(fy2016?.profit.ariaLabel).toContain('loss')

    // FY 2020-21 empty column keeps its place
    const fy2020 = model.years.find((y) => y.financialYear === '2020-21')
    expect(fy2020?.status).toBe('no_accounts')
    expect(fy2020?.revenue.hasBar).toBe(false)
    expect(fy2020?.revenue.minBarPx).toBe(0)
    expect(fy2020?.revenue.display).toBe('No accounts')
    expect(fy2020?.findingMarkers.missingAccountsId).toBe(
      'finding-missing_accounts-2020-21',
    )

    // FY 2021-22 revised marker
    const fy2021 = model.years.find((y) => y.financialYear === '2021-22')
    expect(fy2021?.isRevised).toBe(true)
    expect(fy2021?.revenue.ariaLabel).toContain('revised accounts')
    expect(fy2021?.findingMarkers.revisedId).toBe(
      'finding-revised_accounts-2021-22',
    )

    // FY 2023-24 likely reading + filed beside it
    const fy2023 = model.years.find((y) => y.financialYear === '2023-24')
    expect(fy2023?.isLikelyAdjusted).toBe(true)
    expect(fy2023?.isCheckUnit).toBe(false)
    expect(fy2023?.revenue.display).toBe('₹8.91 Cr')
    expect(fy2023?.revenue.filedDisplay).toBe('₹8.91 L')
    expect(fy2023?.profit.display).toBe('₹77 L')
    expect(fy2023?.profit.filedDisplay).toBe('₹77,000')
    expect(fy2023?.revenue.ariaLabel).toContain('likely, filed ₹8.91 L')
    expect(fy2023?.findingMarkers.unitMistakeId).toBe(
      'finding-unit_mistake-2023-24',
    )
  })

  it('marks FY 2023-24 as check unit in filed view and omits likely adjustments', () => {
    const res = analyzeFilings(sampleRaw, 'filed', FIXED_TODAY)
    expect(res.ok).toBe(true)
    if (!res.ok) throw new Error(res.error.message)

    const model = buildChartModel(res.story.years)
    const fy2023 = model.years.find((y) => y.financialYear === '2023-24')
    expect(fy2023?.isLikelyAdjusted).toBe(false)
    expect(fy2023?.isCheckUnit).toBe(true)
    expect(fy2023?.revenue.display).toBe('₹8.91 L')
    expect(fy2023?.revenue.filedDisplay).toBeNull()
    expect(fy2023?.profit.display).toBe('₹77,000')
    expect(fy2023?.revenue.ariaLabel).toContain('check unit')
    expect(fy2023?.profit.ariaLabel).toContain('check unit')
  })

  it('uses 0px and no bar for exact zero values, while non-zero small values get minBarPx=2', () => {
    const zeroInput = JSON.stringify({
      company: 'Zero Margin Co',
      filings: [
        {
          id: 'Z1',
          form: 'Incorporation',
          filed: '2022-04-01',
          financial_year: null,
          directors: ['A'],
          capital_inr: 100000,
        },
        {
          id: 'Z2',
          form: 'Accounts',
          filed: '2023-10-01',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 0,
          profit: 0,
        },
        {
          id: 'Z3',
          form: 'Accounts',
          filed: '2024-10-01',
          financial_year: '2023-24',
          unit: 'crores',
          revenue: 10,
          profit: 0.01,
        },
      ],
    })
    const res = analyzeFilings(zeroInput, 'likely', FIXED_TODAY)
    expect(res.ok).toBe(true)
    if (!res.ok) throw new Error(res.error.message)

    const model = buildChartModel(res.story.years)
    const fy2022 = model.years[0]
    expect(fy2022?.revenue.hasBar).toBe(false)
    expect(fy2022?.revenue.barPct).toBe(0)
    expect(fy2022?.revenue.minBarPx).toBe(0)
    expect(fy2022?.revenue.direction).toBe('zero')
    expect(fy2022?.profit.hasBar).toBe(false)
    expect(fy2022?.profit.minBarPx).toBe(0)

    const fy2023 = model.years[1]
    expect(fy2023?.profit.hasBar).toBe(true)
    expect(fy2023?.profit.minBarPx).toBe(2)
  })

  it('handles a 40-year company and a no-accounts company cleanly', () => {
    const filings40: Array<Record<string, unknown>> = [
      {
        id: 'INC',
        form: 'Incorporation',
        filed: '1985-04-01',
        financial_year: null,
        directors: ['Founder'],
        capital_inr: 100000,
      },
    ]
    for (let i = 0; i < 40; i += 1) {
      const startYear = 1985 + i
      const endShort = String((startYear + 1) % 100).padStart(2, '0')
      const fy = `${startYear}-${endShort}`
      if (i === 15) continue // leave one empty gap year
      filings40.push({
        id: `ACC-${i + 1}`,
        form: 'Accounts',
        filed: `${startYear + 1}-09-30`,
        financial_year: fy,
        unit: 'lakhs',
        revenue: (i + 1) * 25,
        profit: i % 6 === 0 ? -12 : (i + 1) * 2.5,
      })
    }

    const res40 = analyzeFilings(
      JSON.stringify({ company: 'Forty Year Co', filings: filings40 }),
      'likely',
      FIXED_TODAY,
    )
    expect(res40.ok).toBe(true)
    if (!res40.ok) throw new Error(res40.error.message)

    const model40 = buildChartModel(res40.story.years)
    expect(model40.hasAccounts).toBe(true)
    expect(model40.years).toHaveLength(40)
    expect(model40.years[15]?.status).toBe('no_accounts')

    const noAcc = analyzeFilings(
      JSON.stringify({
        company: 'No Accounts Co',
        filings: [
          {
            id: 'I1',
            form: 'Incorporation',
            filed: '2024-04-01',
            financial_year: null,
            directors: ['A'],
            capital_inr: 100000,
          },
        ],
      }),
      'likely',
      FIXED_TODAY,
    )
    expect(noAcc.ok).toBe(true)
    if (!noAcc.ok) throw new Error(noAcc.error.message)
    const noAccModel = buildChartModel(noAcc.story.years)
    expect(noAccModel.hasAccounts).toBe(false)
  })
})
