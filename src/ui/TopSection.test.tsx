import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { Finding, YearStoryRow } from '../domain/index.ts'
import { CheckGrid } from './CheckGrid.tsx'
import { ProfitTrendBars, RevenueTrendBars } from './HeadlineTrendBars.tsx'

function makeYearRow(
  fy: string,
  revenueRupees: number | null,
  profitRupees: number | null,
  isLikelyAdjusted = false,
): YearStoryRow {
  return {
    financialYear: fy,
    accounts:
      revenueRupees === null || profitRupees === null
        ? null
        : {
            status: 'valid',
            filingId: `A-${fy}`,
            filingIndex: 0,
            filed: '2025-10-01',
            filedDisplay: '1 Oct 2025',
            isRevised: false,
            supersededCount: 0,
            supersededFilings: [],
            revisionSummary: null,
            isFlaggedUnitMistake: isLikelyAdjusted,
            isLikelyAdjusted,
            revenueRupees,
            profitRupees,
            filedRevenueRupees: revenueRupees,
            filedProfitRupees: profitRupees,
            revenueDisplay: `₹${revenueRupees}`,
            filedRevenueDisplay: `₹${revenueRupees}`,
            profitDisplay: `₹${profitRupees}`,
            filedProfitDisplay: `₹${profitRupees}`,
            marginPct: null,
            marginDisplay: null,
            revenueChange: {
              status: 'none',
              pct: null,
              display: '—',
              comparedToFy: null,
              isAfterGap: false,
              usesLikelyValue: false,
            },
            profitChange: {
              status: 'none',
              pct: null,
              display: '—',
              comparedToFy: null,
              isAfterGap: false,
              usesLikelyValue: false,
            },
          },
    shareholders: null,
    events: [],
    findingIds: [],
    findingKinds: [],
  }
}

describe('CheckGrid', () => {
  afterEach(() => {
    cleanup()
  })

  it('shows at most 4 items and links the rest to #findings', () => {
    const findings: Finding[] = Array.from({ length: 6 }, (_, i) => ({
      id: `finding-test-${i + 1}`,
      kind: 'missing_accounts',
      group: 'check',
      title: `Check item ${i + 1}`,
      found: 'Found detail',
      did: 'Did detail',
      filingIds: [],
      financialYears: [`202${i}-2${i + 1}`],
    }))

    render(<CheckGrid findings={findings} />)

    expect(screen.getByText('6 things to check')).toBeInTheDocument()
    const details = screen.getByLabelText('Things to check')
    expect(details).not.toHaveAttribute('open')
    details.setAttribute('open', '')
    const list = screen.getByRole('list')
    expect(within(list).getAllByRole('link')).toHaveLength(4)
    expect(screen.queryByText('Check item 5')).not.toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: '2 more to check' }),
    ).toHaveAttribute('href', '#findings')
  })

  it('uses "to" only for consecutive years, counts non-consecutive gaps, and hides duplicate years', () => {
    const findings: Finding[] = [
      {
        id: 'finding-non-consecutive',
        kind: 'missing_annual_returns',
        group: 'check',
        title: '6 annual returns not in this file',
        found: 'Found',
        did: 'Did',
        filingIds: [],
        financialYears: [
          '2018-19',
          '2019-20',
          '2020-21',
          '2021-22',
          '2023-24',
          '2024-25',
        ],
      },
      {
        id: 'finding-consecutive',
        kind: 'missing_annual_returns',
        group: 'check',
        title: '3 annual returns not in this file',
        found: 'Found',
        did: 'Did',
        filingIds: [],
        financialYears: ['2019-20', '2020-21', '2021-22'],
      },
      {
        id: 'finding-single-duplicate',
        kind: 'unit_mistake',
        group: 'check',
        title: 'Probable unit mistake in FY 2023-24',
        found: 'Found',
        did: 'Did',
        filingIds: [],
        financialYears: ['2023-24'],
      },
      {
        id: 'finding-single-missing',
        kind: 'loan_repayment_before_registration',
        group: 'check',
        title: 'Loan repayment filed before registration (Sample Bank)',
        found: 'Found',
        did: 'Did',
        filingIds: [],
        financialYears: ['2019-20'],
      },
    ]

    render(<CheckGrid findings={findings} />)

    expect(
      screen.getByText('6 years between FY 2018-19 and FY 2024-25'),
    ).toBeInTheDocument()
    expect(screen.getByText('FY 2019-20 to 2021-22')).toBeInTheDocument()
    expect(screen.getByText('FY 2019-20')).toBeInTheDocument()
    // Only the KeepUnitsTogether span inside the title exists, not a duplicate line underneath.
    expect(screen.getAllByText('FY 2023-24')).toHaveLength(1)
  })
})

describe('HeadlineTrendBars', () => {
  afterEach(() => {
    cleanup()
  })

  it('shows at most the latest 10 years, labels first and last year, and stripes likely bars', () => {
    const rows: YearStoryRow[] = Array.from({ length: 12 }, (_, i) => {
      const start = 2013 + i
      const fy = `${start}-${String((start + 1) % 100).padStart(2, '0')}`
      if (fy === '2020-21') return makeYearRow(fy, null, null)
      if (fy === '2023-24') return makeYearRow(fy, 800, 80, true)
      if (fy === '2019-20') return makeYearRow(fy, 500, -100)
      return makeYearRow(fy, (i + 1) * 100, (i + 1) * 10)
    })

    render(
      <>
        <RevenueTrendBars years={rows} />
        <ProfitTrendBars years={rows} />
      </>,
    )

    const revChart = screen.getByRole('figure', {
      name: 'Revenue trend from FY 2015-16 to FY 2024-25',
    })
    const profitChart = screen.getByRole('figure', {
      name: 'Profit and loss trend from FY 2015-16 to FY 2024-25',
    })

    expect(within(revChart).getByText('2015-16')).toBeInTheDocument()
    expect(within(revChart).getByText('2024-25')).toBeInTheDocument()
    expect(within(revChart).queryByText('2013-14')).not.toBeInTheDocument()
    expect(
      revChart.querySelector('[style*="repeating-linear-gradient"]'),
    ).not.toBeNull()
    expect(
      profitChart.querySelector('[style*="repeating-linear-gradient"]'),
    ).not.toBeNull()
    expect(profitChart.querySelector('.bg-loss')).not.toBeNull()
  })
})
