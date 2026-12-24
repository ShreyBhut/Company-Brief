import { compareFinancialYears } from '../dates.ts'
import type {
  CheckContext,
  FindingDraft,
  ValidAccountsFiling,
} from '../types.ts'

export function checkMixedUnits(context: CheckContext): FindingDraft[] {
  if (context.unitsSeen.length <= 1) return []

  const accounts = context.filings.filter(
    (f): f is ValidAccountsFiling =>
      f.kind === 'accounts' && f.accountsStatus === 'valid',
  )
  const filingIds = accounts.map((f) => f.id)
  const financialYears = [
    ...new Set(accounts.map((f) => f.financialYear)),
  ].sort(compareFinancialYears)

  return [
    {
      kind: 'mixed_units',
      group: 'handled',
      title: 'Mixed reporting units converted to rupees',
      found: `Accounts filings use multiple units: ${context.unitsSeen.join(', ')}.`,
      did: 'Converted all readable revenue and profit amounts into whole rupees so years compare on one scale.',
      filingIds,
      financialYears,
    },
  ]
}
