import {
  formatDisplayDate,
  formatRupees,
  type CompanyStory,
  type ParsedFiling,
} from '../domain/index.ts'

const RAW_FIELD_LABELS: Record<string, string> = {
  id: 'Filing ID',
  form: 'Form',
  filed: 'Filed on',
  financial_year: 'Financial year',
  unit: 'Unit',
  revenue: 'Revenue',
  profit: 'Profit',
  note: 'Note',
  directors: 'Directors',
  capital_inr: 'Share capital (INR)',
  shareholders: 'Shareholders',
  shares: 'Shares allotted',
  raised_inr: 'Amount raised (INR)',
  lender: 'Lender',
  amount_inr: 'Loan amount (INR)',
  name: 'Director',
}

export function formatRawFieldLabel(key: string): string {
  const known = RAW_FIELD_LABELS[key]
  if (known) return known
  const words = key.replace(/_/g, ' ').trim()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export function formatRawFieldValue(value: unknown): string {
  if (value === null) return 'Not specified'
  if (value === undefined) return '—'
  if (Array.isArray(value)) return value.map(formatRawFieldValue).join(', ')
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

export function buildConvertedRows(
  filing: ParsedFiling,
  story: CompanyStory,
): Array<{ label: string; value: string }> {
  const rows: Array<{ label: string; value: string }> = [
    { label: 'Standard date', value: formatDisplayDate(filing.filed) },
    {
      label: 'Financial year',
      value:
        filing.financialYear === null
          ? `FY ${filing.effectiveFinancialYear} (assigned from filing date)`
          : `FY ${filing.effectiveFinancialYear}`,
    },
  ]

  switch (filing.kind) {
    case 'incorporation':
      rows.push({
        label: 'Share capital',
        value: formatRupees(filing.capitalInr),
      })
      break
    case 'accounts':
      if (filing.accountsStatus === 'valid') {
        rows.push({
          label: 'Revenue (as filed)',
          value: formatRupees(filing.revenueRupees),
        })
        rows.push({
          label: 'Profit (as filed)',
          value:
            filing.profitRupees < 0
              ? `${formatRupees(filing.profitRupees)} loss`
              : formatRupees(filing.profitRupees),
        })
        const yearRow = story.years.find(
          (y) => y.financialYear === filing.financialYear,
        )
        const acc = yearRow?.accounts
        if (acc && acc.filingIndex === filing.index && acc.isLikelyAdjusted) {
          rows.push({
            label: 'Likely figures',
            value: `Revenue ${acc.revenueDisplay}, profit ${acc.profitDisplay}${(acc.profitRupees ?? 0) < 0 ? ' loss' : ''}`,
          })
        }
        if (acc && acc.filingIndex !== filing.index) {
          rows.push({
            label: 'Status',
            value: `Replaced by later filing (${acc.filingId}, filed ${acc.filedDisplay})`,
          })
        } else if (acc && acc.isRevised) {
          rows.push({
            label: 'Revision note',
            value: acc.revisionSummary
              ? `Latest filing (${acc.revisionSummary})`
              : 'Latest revised filing',
          })
        }
      } else {
        rows.push({
          label: 'Status',
          value: `Figures unreadable (${filing.unreadableReasons.join(', ')})`,
        })
      }
      break
    case 'share_allotment':
      rows.push({
        label: 'Amount raised',
        value: formatRupees(filing.raisedInr),
      })
      break
    case 'loan_registered':
    case 'loan_repaid':
      rows.push({
        label: 'Loan amount',
        value: formatRupees(filing.amountInr),
      })
      break
    default:
      break
  }

  return rows
}
