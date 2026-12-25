import { describe, expect, it } from 'vitest'
import sampleRaw from '../data/filings.json?raw'
import { DEFAULT_VIEW, analyzeFilings } from './index.ts'
import type { CompanyStory } from './story.ts'

const FIXED_TODAY = '2026-12-24'

function buildSampleStory(view = DEFAULT_VIEW): CompanyStory {
  const result = analyzeFilings(sampleRaw, view, FIXED_TODAY)
  expect(result.ok).toBe(true)
  if (!result.ok) throw new Error(result.error.message)
  return result.story
}

describe('SPEC section 6 expected results for the sample', () => {
  it('uses likely as DEFAULT_VIEW', () => {
    expect(DEFAULT_VIEW).toBe('likely')
  })

  it('produces the exact year-by-year table in likely view', () => {
    const story = buildSampleStory('likely')

    const summaryRows = story.years.map((row) => ({
      fy: row.financialYear,
      revised: row.accounts?.isRevised ?? false,
      likely: row.accounts?.isLikelyAdjusted ?? false,
      revenue: row.accounts ? row.accounts.revenueDisplay : 'no accounts',
      filedRevenue: row.accounts?.filedRevenueDisplay ?? null,
      profit: row.accounts ? row.accounts.profitDisplay : 'no accounts',
      filedProfit: row.accounts?.filedProfitDisplay ?? null,
      margin: row.accounts?.marginDisplay ?? null,
    }))

    expect(summaryRows).toEqual([
      {
        fy: '2016-17',
        revised: false,
        likely: false,
        revenue: '₹18.4 L',
        filedRevenue: '₹18.4 L',
        profit: '−₹3.1 L',
        filedProfit: '−₹3.1 L',
        margin: '−16.8%',
      },
      {
        fy: '2017-18',
        revised: false,
        likely: false,
        revenue: '₹96.4 L',
        filedRevenue: '₹96.4 L',
        profit: '₹4.1 L',
        filedProfit: '₹4.1 L',
        margin: '4.3%',
      },
      {
        fy: '2018-19',
        revised: false,
        likely: false,
        revenue: '₹2.15 Cr',
        filedRevenue: '₹2.15 Cr',
        profit: '₹18.2 L',
        filedProfit: '₹18.2 L',
        margin: '8.5%',
      },
      {
        fy: '2019-20',
        revised: false,
        likely: false,
        revenue: '₹1.98 Cr',
        filedRevenue: '₹1.98 Cr',
        profit: '−₹22.6 L',
        filedProfit: '−₹22.6 L',
        margin: '−11.4%',
      },
      {
        fy: '2020-21',
        revised: false,
        likely: false,
        revenue: 'no accounts',
        filedRevenue: null,
        profit: 'no accounts',
        filedProfit: null,
        margin: null,
      },
      {
        fy: '2021-22',
        revised: true,
        likely: false,
        revenue: '₹4.13 Cr',
        filedRevenue: '₹4.13 Cr',
        profit: '₹29.8 L',
        filedProfit: '₹29.8 L',
        margin: '7.2%',
      },
      {
        fy: '2022-23',
        revised: false,
        likely: false,
        revenue: '₹6.38 Cr',
        filedRevenue: '₹6.38 Cr',
        profit: '₹54 L',
        filedProfit: '₹54 L',
        margin: '8.5%',
      },
      {
        fy: '2023-24',
        revised: false,
        likely: true,
        revenue: '₹8.91 Cr',
        filedRevenue: '₹8.91 L',
        profit: '₹77 L',
        filedProfit: '₹77,000',
        margin: '8.6%',
      },
      {
        fy: '2024-25',
        revised: false,
        likely: false,
        revenue: '₹11.25 Cr',
        filedRevenue: '₹11.25 Cr',
        profit: '₹1.02 Cr',
        filedProfit: '₹1.02 Cr',
        margin: '9.1%',
      },
    ])
  })

  it('shows exact filed values and marks flagged comparisons as not comparable in filed view', () => {
    const story = buildSampleStory('filed')

    const fy2023 = story.years.find((y) => y.financialYear === '2023-24')
    expect(fy2023?.accounts?.isFlaggedUnitMistake).toBe(true)
    expect(fy2023?.accounts?.isLikelyAdjusted).toBe(false)
    expect(fy2023?.accounts?.revenueDisplay).toBe('₹8.91 L')
    expect(fy2023?.accounts?.profitDisplay).toBe('₹77,000')
    expect(fy2023?.accounts?.revenueChange.display).toBe('not comparable')

    const fy2024 = story.years.find((y) => y.financialYear === '2024-25')
    expect(fy2024?.accounts?.revenueChange.display).toBe('not comparable')
    expect(fy2024?.accounts?.profitChange.display).toBe('not comparable')
    expect(story.headlines.latestRevenue?.changeDisplay).toBe('not comparable')
    expect(story.headlines.latestRevenue?.changeNote).toBe(
      'Not comparable: check the FY 2023-24 unit',
    )

    const unitFindingFiled = story.findings.find(
      (f) => f.kind === 'unit_mistake',
    )
    expect(unitFindingFiled?.did).toContain('₹8.91 L')
    expect(unitFindingFiled?.did).toContain('not comparable')
    expect(unitFindingFiled?.did).not.toContain('₹8.91 Cr')
    expect(unitFindingFiled?.did).not.toContain('₹77 L')
  })

  it('computes record counts, headline growth, and revision delta', () => {
    const story = buildSampleStory('likely')

    expect(story.totalRecords).toBe(19)
    expect(story.uniqueFilingsCount).toBe(18)
    expect(story.incorporatedDisplay).toBe('11 Jul 2016')
    expect(story.latestAccountsFy).toBe('2024-25')

    expect(story.headlines.latestRevenue?.amountDisplay).toBe('₹11.25 Cr')
    expect(story.headlines.latestRevenue?.changeDisplay).toBe('+26%')
    expect(story.headlines.latestRevenue?.usesLikelyValue).toBe(true)
    expect(story.headlines.latestProfit?.amountDisplay).toBe('₹1.02 Cr')
    expect(story.headlines.growthSinceFirstFullYear).toMatchObject({
      firstFullYearFy: '2017-18',
      latestFy: '2024-25',
      multipleDisplay: '11.7×',
      status: 'computed',
      sinceNote: 'since FY 2017-18, its first full year',
    })

    const fy2017 = story.years.find((y) => y.financialYear === '2017-18')
    expect(fy2017?.accounts?.revenueChange).toMatchObject({
      status: 'part_year',
      pct: null,
      display: 'Not compared: FY 2016-17 was a part year',
      comparedToFy: '2016-17',
    })
    expect(fy2017?.accounts?.profitChange).toMatchObject({
      status: 'part_year',
      pct: null,
      display: 'Not compared: FY 2016-17 was a part year',
      comparedToFy: '2016-17',
    })

    const fy2023 = story.years.find((y) => y.financialYear === '2023-24')
    expect(fy2023?.accounts?.revenueChange.usesLikelyValue).toBe(true)
    expect(fy2023?.accounts?.profitChange.usesLikelyValue).toBe(true)
    const fy2024 = story.years.find((y) => y.financialYear === '2024-25')
    expect(fy2024?.accounts?.revenueChange.usesLikelyValue).toBe(true)
    expect(fy2024?.accounts?.profitChange.usesLikelyValue).toBe(true)

    const unitFindingLikely = story.findings.find(
      (f) => f.kind === 'unit_mistake',
    )
    expect(unitFindingLikely?.did).toContain('₹8.91 Cr')

    const fy2021 = story.years.find((y) => y.financialYear === '2021-22')
    expect(fy2021?.accounts?.revisionSummary).toBe(
      'revenue +₹10 L, profit −₹1.7 L',
    )
    expect(fy2021?.accounts?.revenueChange).toMatchObject({
      comparedToFy: '2019-20',
      isAfterGap: true,
    })
    expect(fy2021?.accounts?.profitChange).toMatchObject({
      status: 'loss_to_profit',
      display: 'moved from loss to profit',
      comparedToFy: '2019-20',
      isAfterGap: true,
    })
    expect(fy2021?.accounts?.supersededFilings).toHaveLength(1)
    expect(fy2021?.accounts?.supersededFilings[0]?.filingId).toBe('S1166')
  })

  it('produces exactly 10 findings across check (4), handled (4), and context (2)', () => {
    const story = buildSampleStory('likely')

    expect(story.findings).toHaveLength(10)
    expect(story.findingsByGroup.check).toHaveLength(4)
    expect(story.findingsByGroup.handled).toHaveLength(4)
    expect(story.findingsByGroup.context).toHaveLength(2)
  })

  it('includes the grouped Dec 2020 director change in FY 2020-21 and does not mark repaid loan outstanding', () => {
    const story = buildSampleStory('likely')

    const fy2020 = story.years.find((y) => y.financialYear === '2020-21')
    expect(fy2020?.accounts).toBeNull()
    expect(fy2020?.events).toHaveLength(1)
    expect(fy2020?.events[0]).toMatchObject({
      filed: '2020-12-02',
      filedDisplay: '2 Dec 2020',
      filingIds: ['S1130', 'S1131'],
    })
    expect(fy2020?.events[0]?.summary).toContain('Arvind Rao')
    expect(fy2020?.events[0]?.summary).toContain('Farah Khan')

    expect(story.loans.outstanding).toEqual([])
  })

  it('records shareholder counts and share allotment without naming buyers', () => {
    const story = buildSampleStory('likely')

    expect(story.shareholdersRange).toMatchObject({
      earliestFy: '2016-17',
      earliestCount: 2,
      latestFy: '2022-23',
      latestCount: 5,
      minCount: 2,
      maxCount: 5,
    })

    expect(story.shareAllotments).toHaveLength(1)
    expect(story.shareAllotments[0]).toMatchObject({
      filingId: 'S1077',
      filedDisplay: '15 Feb 2019',
      monthYearDisplay: 'Feb 2019',
      shares: 15000,
      raisedDisplay: '₹45 L',
    })
    const fy2018 = story.years.find((y) => y.financialYear === '2018-19')
    const allotmentEvent = fy2018?.events.find((e) =>
      e.filingIds.includes('S1077'),
    )
    expect(allotmentEvent?.summary).toContain('15,000')
    expect(allotmentEvent?.summary).toContain('₹45 L')
    expect(allotmentEvent?.summary).not.toMatch(/bought|investor|buyer/i)
  })

  it('builds SPEC section 7C headline and story sentences without repeating the full company name', () => {
    const story = buildSampleStory('likely')
    expect(story.storyHeadline).toBe('Revenue grew from ₹96.4 L to ₹11.25 Cr')
    expect(story.storySentences).toEqual([
      'Set up in July 2016.',
      'It made a loss in FY 2016-17 and FY 2019-20, and a profit in every other year on file.',
      'It raised ₹45 L by allotting shares and registered ₹1.2 Cr in loans.',
    ])
    for (const sentence of [story.storyHeadline, ...story.storySentences]) {
      expect(sentence).not.toContain('Tarangini Packaging Private Limited')
    }
  })

  it('uses "fell" in the headline when revenue decreased', () => {
    const payload = {
      company: 'Shrinking Sales Co',
      filings: [
        {
          id: 'I1',
          form: 'Incorporation',
          filed: '2020-04-01',
          financial_year: null,
          directors: ['Asha'],
          capital_inr: 100000,
        },
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2021-10-15',
          financial_year: '2020-21',
          unit: 'lakhs',
          revenue: 90,
          profit: 10,
        },
        {
          id: 'A2',
          form: 'Accounts',
          filed: '2022-10-15',
          financial_year: '2021-22',
          unit: 'lakhs',
          revenue: 45,
          profit: 2,
        },
      ],
    }

    const res = analyzeFilings(JSON.stringify(payload), 'likely', FIXED_TODAY)
    expect(res.ok).toBe(true)
    if (!res.ok) throw new Error(res.error.message)

    expect(res.story.storyHeadline).toBe('Revenue fell from ₹90 L to ₹45 L')
    expect(res.story.storySentences[0]).toBe('Set up in April 2020.')
    expect(res.story.headlines.growthSinceFirstFullYear.sinceNote).toBe(
      'since FY 2020-21',
    )
  })

  it('reads cleanly for a company that only made losses', () => {
    const payload = {
      company: 'Red Ink Ventures Private Limited',
      filings: [
        {
          id: 'I1',
          form: 'Incorporation',
          filed: '2021-04-01',
          financial_year: null,
          directors: ['Asha'],
          capital_inr: 100000,
        },
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2022-10-15',
          financial_year: '2021-22',
          unit: 'lakhs',
          revenue: 25,
          profit: -8,
        },
        {
          id: 'A2',
          form: 'Accounts',
          filed: '2023-10-15',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 40,
          profit: -4,
        },
      ],
    }

    const res = analyzeFilings(JSON.stringify(payload), 'likely', FIXED_TODAY)
    expect(res.ok).toBe(true)
    if (!res.ok) throw new Error(res.error.message)

    expect(res.story.storyHeadline).toBe('Revenue grew from ₹25 L to ₹40 L')
    expect(res.story.storySentences).toContain(
      'It reported a loss in every year on file.',
    )
  })

  it('formats 3 or more loss years with commas and one "and"', () => {
    const payload = {
      company: 'Multi Loss Co',
      filings: [
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2022-10-01',
          financial_year: '2021-22',
          unit: 'lakhs',
          revenue: 10,
          profit: -1,
        },
        {
          id: 'A2',
          form: 'Accounts',
          filed: '2023-10-01',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 12,
          profit: -2,
        },
        {
          id: 'A3',
          form: 'Accounts',
          filed: '2024-10-01',
          financial_year: '2023-24',
          unit: 'lakhs',
          revenue: 15,
          profit: -3,
        },
        {
          id: 'A4',
          form: 'Accounts',
          filed: '2025-10-01',
          financial_year: '2024-25',
          unit: 'lakhs',
          revenue: 20,
          profit: 4,
        },
      ],
    }

    const res = analyzeFilings(JSON.stringify(payload), 'likely', FIXED_TODAY)
    expect(res.ok).toBe(true)
    if (!res.ok) throw new Error(res.error.message)

    expect(res.story.storySentences).toContain(
      'It made a loss in FY 2021-22, FY 2022-23 and FY 2023-24, and a profit in every other year on file.',
    )
  })

  it('reads cleanly for a company with a single year of accounts', () => {
    const payload = {
      company: 'Single Year Co',
      filings: [
        {
          id: 'I1',
          form: 'Incorporation',
          filed: '2023-07-10',
          financial_year: null,
          directors: ['Asha'],
          capital_inr: 100000,
        },
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2024-10-20',
          financial_year: '2023-24',
          unit: 'lakhs',
          revenue: 62,
          profit: -5,
        },
      ],
    }

    const res = analyzeFilings(JSON.stringify(payload), 'likely', FIXED_TODAY)
    expect(res.ok).toBe(true)
    if (!res.ok) throw new Error(res.error.message)

    expect(res.story.storyHeadline).toBe('Revenue was ₹62 L in FY 2023-24')
    expect(res.story.storySentences).toEqual([
      'Set up in July 2023.',
      'It reported a loss in FY 2023-24.',
    ])
  })

  it('names the financial year for a single profitable year of accounts', () => {
    const payload = {
      company: 'Single Profit Co',
      filings: [
        {
          id: 'I1',
          form: 'Incorporation',
          filed: '2024-04-01',
          financial_year: null,
          directors: ['Divya'],
          capital_inr: 1500000,
        },
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2025-10-12',
          financial_year: '2024-25',
          unit: 'lakhs',
          revenue: 68.5,
          profit: 5.4,
        },
      ],
    }

    const res = analyzeFilings(JSON.stringify(payload), 'likely', FIXED_TODAY)
    expect(res.ok).toBe(true)
    if (!res.ok) throw new Error(res.error.message)

    expect(res.story.storyHeadline).toBe('Revenue was ₹68.5 L in FY 2024-25')
    expect(res.story.storySentences).toEqual([
      'Set up in April 2024.',
      'It made a profit in FY 2024-25.',
    ])
  })
})

describe('story edge cases', () => {
  it('keeps an Accounts year with unreadable figures out of calculations and never calls it no accounts', () => {
    const payload = {
      company: 'Unreadable Row Co',
      filings: [
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2022-10-15',
          financial_year: '2021-22',
          unit: 'lakhs',
          revenue: 50,
          profit: 5,
        },
        {
          id: 'A2',
          form: 'Accounts',
          filed: '2023-10-15',
          financial_year: '2022-23',
          unit: 'USD',
          revenue: 'N/A',
          profit: 10,
        },
      ],
    }

    const res = analyzeFilings(JSON.stringify(payload), 'likely', FIXED_TODAY)
    expect(res.ok).toBe(true)
    if (!res.ok) throw new Error(res.error.message)

    const badYear = res.story.years.find((y) => y.financialYear === '2022-23')
    expect(badYear?.accounts?.status).toBe('unreadable_figures')
    expect(badYear?.accounts?.revenueRupees).toBeNull()
    expect(badYear?.accounts?.profitRupees).toBeNull()
    expect(
      res.story.findings.some((f) => f.kind === 'unreadable_accounts_figures'),
    ).toBe(true)
    expect(res.story.findings.some((f) => f.kind === 'missing_accounts')).toBe(
      false,
    )
  })

  it('handles empty filings array cleanly', () => {
    const res = analyzeFilings(
      JSON.stringify({ company: 'Blank Co', filings: [] }),
      'likely',
      FIXED_TODAY,
    )
    expect(res.ok).toBe(true)
    if (!res.ok) throw new Error(res.error.message)

    expect(res.story.company).toBe('Blank Co')
    expect(res.story.years).toEqual([])
    expect(res.story.findings).toEqual([])
    expect(res.story.storySentences[0]).toContain('No filings')
  })
})
