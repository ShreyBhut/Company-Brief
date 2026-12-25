import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { analyzeFilings } from '../domain/index.ts'
import { ChartsSection } from './ChartsSection.tsx'

describe('ChartsSection', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders a 40-year input cleanly without errors', () => {
    const filings: Array<Record<string, unknown>> = [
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
      filings.push({
        id: `ACC-${i + 1}`,
        form: 'Accounts',
        filed: `${startYear + 1}-09-30`,
        financial_year: `${startYear}-${endShort}`,
        unit: 'lakhs',
        revenue: (i + 1) * 20,
        profit: i === 2 ? -5 : (i + 1) * 2,
      })
    }

    const res = analyzeFilings(
      JSON.stringify({ company: 'Forty Year Co', filings }),
      'likely',
      '2026-12-24',
    )
    expect(res.ok).toBe(true)
    if (!res.ok) throw new Error(res.error.message)

    render(
      <ChartsSection story={res.story} view="likely" onChangeView={() => {}} />,
    )

    expect(
      screen.getByRole('region', { name: 'Revenue and profit charts' }),
    ).toBeInTheDocument()
    expect(
      screen.getAllByRole('button', { name: /FY 1985-86 revenue/ }).length,
    ).toBeGreaterThan(0)
    expect(
      screen.getAllByRole('button', { name: /FY 2024-25 revenue/ }).length,
    ).toBeGreaterThan(0)
  })

  it('shows a plain message when a company has no accounts filings', () => {
    const res = analyzeFilings(
      JSON.stringify({
        company: 'Empty Accounts Co',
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
      '2026-12-24',
    )
    expect(res.ok).toBe(true)
    if (!res.ok) throw new Error(res.error.message)

    render(
      <ChartsSection story={res.story} view="likely" onChangeView={() => {}} />,
    )

    expect(
      screen.getByText('No accounts filings are on record yet to chart.'),
    ).toBeInTheDocument()
    expect(
      screen.queryByText(
        'Revenue and profit charts use different rupee scales.',
      ),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('radio', { name: 'Likely reading' }),
    ).not.toBeInTheDocument()
  })
})
