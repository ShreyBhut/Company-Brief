import { MAX_FILE_BYTES } from '../domain/index.ts'

export type ProblemExample = {
  id: string
  label: string
  filename: string
  load: () => Promise<string>
}

const LONG_COMPANY =
  `Shree ${'Mahalakshmi '.repeat(14)}Enterprises Pvt Ltd`.slice(0, 200)
const LONG_DIRECTOR = `Rajeshwari_${'Subramanian_'.repeat(15)}Nair`.slice(
  0,
  200,
)
const LONG_LENDER = `National_${'Industrial_Development_'.repeat(8)}Bank`.slice(
  0,
  200,
)
const LONG_NOTE = `Note: ${'long-unbroken-reference-'.repeat(8)}end`.slice(
  0,
  200,
)

export const PROBLEM_EXAMPLES: readonly ProblemExample[] = [
  {
    id: 'empty',
    label: 'Empty file',
    filename: 'empty.json',
    load: async () => '',
  },
  {
    id: 'invalid_json',
    label: 'Broken JSON',
    filename: 'broken.json',
    load: async () => '{ "company": "Acme Traders", "filings": [ }',
  },
  {
    id: 'wrong_shape',
    label: 'Wrong format',
    filename: 'wrong-format.json',
    load: async () => JSON.stringify({ name: 'Acme Traders', records: [] }),
  },
  {
    id: 'no_filings',
    label: 'No filings yet',
    filename: 'no-filings.json',
    load: async () =>
      JSON.stringify({
        company: 'Deccan Solar Systems Private Limited',
        note: 'Newly incorporated company with no filings listed yet.',
        filings: [],
      }),
  },
  {
    id: 'bad_records',
    label: 'Some unreadable records',
    filename: 'some-unreadable.json',
    load: async () =>
      JSON.stringify({
        company: 'Sahyadri Foods Private Limited',
        filings: [
          {
            id: 'F1',
            form: 'Incorporation',
            filed: '2021-05-10',
            financial_year: null,
            directors: ['Anita Joshi'],
            capital_inr: 500000,
          },
          {
            id: 'F2',
            form: 'Accounts',
            filed: '2023-10-20',
            financial_year: '2022-23',
            unit: 'lakhs',
            revenue: 120,
            profit: 14,
          },
          {
            id: 'F3',
            form: 'Director joined',
            filed: '31/02/2023',
            financial_year: null,
            name: 'Vikram Sen',
          },
          {
            id: 'F4',
            form: 'Loan registered',
            filed: '2023-06-15',
            financial_year: null,
            lender: 'ICICI Bank',
          },
          'not-an-object',
        ],
      }),
  },
  {
    id: 'no_accounts',
    label: 'No accounts yet',
    filename: 'no-accounts.json',
    load: async () =>
      JSON.stringify({
        company: 'Vindhya Robotics Private Limited',
        filings: [
          {
            id: 'V1',
            form: 'Incorporation',
            filed: '2023-07-04',
            financial_year: null,
            directors: ['Neha Verma', 'Arjun Mehta'],
            capital_inr: 1000000,
          },
          {
            id: 'V2',
            form: 'Share allotment',
            filed: '2024-02-19',
            financial_year: null,
            shares: 5000,
            raised_inr: 2500000,
          },
          {
            id: 'V3',
            form: 'Loan registered',
            filed: '2024-09-10',
            financial_year: null,
            lender: 'Kotak Mahindra Bank',
            amount_inr: 4000000,
          },
        ],
      }),
  },
  {
    id: 'unreadable_accounts',
    label: 'Unreadable accounts figures',
    filename: 'unreadable-accounts.json',
    load: async () =>
      JSON.stringify({
        company: 'Godavari Spices Private Limited',
        filings: [
          {
            id: 'G1',
            form: 'Incorporation',
            filed: '2020-04-15',
            financial_year: null,
            directors: ['Kavita Rao'],
            capital_inr: 1000000,
          },
          {
            id: 'G2',
            form: 'Accounts',
            filed: '2022-10-18',
            financial_year: '2021-22',
            unit: 'lakhs',
            revenue: 84,
            profit: 7.5,
          },
          {
            id: 'G3',
            form: 'Accounts',
            filed: '2023-10-20',
            financial_year: '2022-23',
            unit: 'millions',
            revenue: 'pending',
            profit: null,
          },
          {
            id: 'G4',
            form: 'Accounts',
            filed: '2024-10-15',
            financial_year: '2023-24',
            unit: 'lakhs',
            revenue: 112,
            profit: 11.2,
          },
        ],
      }),
  },
  {
    id: 'one_year',
    label: 'One year only',
    filename: 'one-year.json',
    load: async () =>
      JSON.stringify({
        company: 'Malabar Coffee Roasters Private Limited',
        filings: [
          {
            id: 'M1',
            form: 'Incorporation',
            filed: '2024-04-01',
            financial_year: null,
            directors: ['Divya Menon', 'Karthik Nair'],
            capital_inr: 1500000,
          },
          {
            id: 'M2',
            form: 'Accounts',
            filed: '2025-10-12',
            financial_year: '2024-25',
            unit: 'lakhs',
            revenue: 68.5,
            profit: 5.4,
          },
        ],
      }),
  },
  {
    id: '5000_filings',
    label: '5,000 filings',
    filename: '5000-filings.json',
    load: async () => {
      const mod = await import('../examples/generators.ts')
      return mod.generateFiveThousandFilingsJson()
    },
  },
  {
    id: '40_years',
    label: '40 years of filings',
    filename: '40-years.json',
    load: async () => {
      const mod = await import('../examples/generators.ts')
      return mod.generateFortyYearsJson()
    },
  },
  {
    id: 'long_names',
    label: 'Very long names',
    filename: 'long-names.json',
    load: async () =>
      JSON.stringify({
        company: LONG_COMPANY,
        note: LONG_NOTE,
        filings: [
          {
            id: 'L1',
            form: 'Incorporation',
            filed: '2021-05-01',
            financial_year: null,
            directors: [LONG_DIRECTOR],
            capital_inr: 1000000,
          },
          {
            id: 'L2',
            form: 'Loan registered',
            filed: '2022-08-15',
            financial_year: null,
            lender: LONG_LENDER,
            amount_inr: 2500000,
          },
          {
            id: 'L3',
            form: 'Accounts',
            filed: '2023-10-20',
            financial_year: '2022-23',
            unit: 'lakhs',
            revenue: 150,
            profit: 12.5,
          },
        ],
      }),
  },
  {
    id: 'over_5mb',
    label: 'File over 5 MB',
    filename: 'too-large.json',
    load: async () =>
      `{"company":"Large File Test","note":"${'x'.repeat(MAX_FILE_BYTES + 200_000)}","filings":[]}`,
  },
]
