const FIVE_THOUSAND_COUNT = 5000

const BASE_ACCOUNTS = [
  { fy: '2016-17', filed: '2017-10-18', unit: 'lakhs', rev: 42.5, prof: -6.2 },
  { fy: '2017-18', filed: '14/10/2018', unit: 'lakhs', rev: 138.4, prof: 9.8 },
  { fy: '2018-19', filed: '2019-10-22', unit: 'crores', rev: 2.94, prof: 0.24 },
  {
    fy: '2019-20',
    filed: '2020-12-19',
    unit: 'crores',
    rev: 3.12,
    prof: -0.18,
  },
  { fy: '2020-21', filed: '11/11/2021', unit: 'crores', rev: 3.85, prof: 0.31 },
  { fy: '2021-22', filed: '2022-10-27', unit: 'lakhs', rev: 540.2, prof: 44.6 },
  {
    fy: '2022-23',
    filed: '2023-10-25',
    unit: 'rupees',
    rev: 71800000,
    prof: 6200000,
  },
  // Probable unit mistake: lakhs instead of crores
  { fy: '2023-24', filed: '2024-10-29', unit: 'lakhs', rev: 9.45, prof: 0.82 },
  { fy: '2024-25', filed: '2025-10-21', unit: 'crores', rev: 12.1, prof: 1.18 },
] as const

const START_YEARS = [
  2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024,
] as const

export function buildFiveThousandFilingsPayload(): {
  note: string
  company: string
  filings: Record<string, unknown>[]
} {
  const filings: Record<string, unknown>[] = []
  let seq = 1
  const nextId = () => `K${String(seq++).padStart(5, '0')}`

  filings.push({
    id: nextId(),
    form: 'Incorporation',
    filed: '2016-06-15',
    financial_year: null,
    directors: ['Meera Kulkarni', 'Rohan Deshmukh'],
    capital_inr: 2500000,
  })

  for (const row of BASE_ACCOUNTS) {
    const filing = {
      id: nextId(),
      form: 'Accounts',
      filed: row.filed,
      financial_year: row.fy,
      unit: row.unit,
      revenue: row.rev,
      profit: row.prof,
    }
    filings.push(filing)
    if (row.fy === '2021-22') {
      filings.push({ ...filing })
    }
  }

  for (const [idx, fy] of [
    '2017-18',
    '2018-19',
    '2019-20',
    '2021-22',
    '2022-23',
    '2024-25',
  ].entries()) {
    const startYear = Number(fy.slice(0, 4))
    filings.push({
      id: nextId(),
      form: 'Annual return',
      filed: `${startYear + 1}-11-18`,
      financial_year: fy,
      shareholders: 2 + Math.floor(idx / 2),
    })
  }

  filings.push(
    {
      id: nextId(),
      form: 'Share allotment',
      filed: '2018-09-12',
      financial_year: null,
      shares: 12000,
      raised_inr: 3600000,
    },
    {
      id: nextId(),
      form: 'Loan registered',
      filed: '2019-08-05',
      financial_year: null,
      lender: 'HDFC Bank',
      amount_inr: 9000000,
    },
    {
      id: nextId(),
      form: 'Loan repaid',
      filed: '2023-07-19',
      financial_year: null,
      lender: 'HDFC Bank',
      amount_inr: 9000000,
    },
  )

  const remaining = FIVE_THOUSAND_COUNT - filings.length
  const forms = [
    'Board resolution',
    'Charge modification',
    'Registered office update',
    'Key managerial filing',
  ] as const

  for (let i = 0; i < remaining; i++) {
    const fyStart = START_YEARS[i % START_YEARS.length] ?? 2024
    const fyMonthOffset = (i * 7) % 12 // 0 = April ... 11 = March
    const rawMonth = ((3 + fyMonthOffset) % 12) + 1
    const calendarYear = rawMonth >= 4 ? fyStart : fyStart + 1
    const month = String(rawMonth).padStart(2, '0')
    // Keep 2016 filings on or after incorporation (2016-06-15)
    const dayNum =
      calendarYear === 2016 && rawMonth === 6
        ? 16 + (i % 12)
        : ((i * 11) % 28) + 1
    const safeYear =
      calendarYear === 2016 && rawMonth < 6 ? fyStart + 1 : calendarYear
    const safeMonth = calendarYear === 2016 && rawMonth < 6 ? '07' : month
    const effectiveFyStart = Number(safeMonth) >= 4 ? safeYear : safeYear - 1
    const effectiveFyEnd = String((effectiveFyStart + 1) % 100).padStart(2, '0')
    const day = String(dayNum).padStart(2, '0')
    const filed =
      i % 5 === 0
        ? `${day}/${safeMonth}/${safeYear}`
        : `${safeYear}-${safeMonth}-${day}`

    filings.push({
      id: nextId(),
      form: forms[i % forms.length] ?? 'Board resolution',
      filed,
      financial_year:
        i % 3 === 0 ? `${effectiveFyStart}-${effectiveFyEnd}` : null,
      reference: `REF-${effectiveFyStart}-${String(i + 1).padStart(4, '0')}`,
    })
  }

  return {
    note: 'Generated 5,000-filing example for scale testing.',
    company: 'Kaveri Logistics and Cold Chain Private Limited',
    filings,
  }
}

export function buildFortyYearsPayload(): {
  note: string
  company: string
  filings: Record<string, unknown>[]
} {
  const filings: Record<string, unknown>[] = []
  let seq = 1
  const nextId = () => `N${String(seq++).padStart(4, '0')}`

  filings.push({
    id: nextId(),
    form: 'Incorporation',
    filed: '1985-04-12',
    financial_year: null,
    directors: ['Suresh Iyer', 'Kavita Sharma'],
    capital_inr: 500000,
  })

  for (let offset = 0; offset < 40; offset++) {
    const startYear = 1985 + offset
    const endShort = String((startYear + 1) % 100).padStart(2, '0')
    const fy = `${startYear}-${endShort}`

    if (offset === 6 || offset === 23) {
      if (offset === 23) {
        filings.push({
          id: nextId(),
          form: 'Share allotment',
          filed: `${startYear}-11-10`,
          financial_year: null,
          shares: 8000,
          raised_inr: 4000000,
        })
      }
      continue
    }

    const revLakhs = Math.round(25 * Math.pow(1.135, offset) * 10) / 10
    const isLossYear = fy === '2020-21' || offset === 1
    const profitLakhs = isLossYear
      ? -Math.round(revLakhs * 0.06 * 10) / 10
      : Math.round(revLakhs * (0.07 + (offset % 5) * 0.01) * 10) / 10

    const useCrores = revLakhs >= 250 && offset !== 34
    const unit = useCrores ? 'crores' : 'lakhs'
    const revenue = useCrores
      ? Math.round((revLakhs / 100) * 100) / 100
      : revLakhs
    const profit = useCrores
      ? Math.round((profitLakhs / 100) * 100) / 100
      : profitLakhs

    if (offset === 20) {
      filings.push({
        id: nextId(),
        form: 'Accounts',
        filed: `${startYear + 1}-09-25`,
        financial_year: fy,
        unit,
        revenue: Math.round((revenue - 0.15) * 100) / 100,
        profit: Math.round((profit - 0.04) * 100) / 100,
      })
    }

    filings.push({
      id: nextId(),
      form: 'Accounts',
      filed:
        offset % 4 === 0 ? `22/10/${startYear + 1}` : `${startYear + 1}-10-22`,
      financial_year: fy,
      unit,
      // Probable unit mistake in FY 2019-20 (offset 34): crores entered as lakhs
      revenue:
        offset === 34 ? Math.round((revLakhs / 100) * 100) / 100 : revenue,
      profit:
        offset === 34 ? Math.round((profitLakhs / 100) * 100) / 100 : profit,
    })

    if (offset % 2 === 1) {
      filings.push({
        id: nextId(),
        form: 'Annual return',
        filed: `${startYear + 1}-11-20`,
        financial_year: fy,
        shareholders: 2 + Math.floor(offset / 6),
      })
    }
  }

  filings.push(
    {
      id: nextId(),
      form: 'Loan registered',
      filed: '2012-06-18',
      financial_year: null,
      lender: 'State Bank of India',
      amount_inr: 15000000,
    },
    {
      id: nextId(),
      form: 'Loan repaid',
      filed: '2018-03-14',
      financial_year: null,
      lender: 'State Bank of India',
      amount_inr: 15000000,
    },
  )

  return {
    note: 'Generated 40-year example for long-timeline testing.',
    company: 'Narmada Foundry and Engineering Works Limited',
    filings,
  }
}

export function generateFiveThousandFilingsJson(): string {
  return JSON.stringify(buildFiveThousandFilingsPayload())
}

export function generateFortyYearsJson(): string {
  return JSON.stringify(buildFortyYearsPayload())
}
