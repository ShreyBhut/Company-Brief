import type {
  Finding,
  ProfitChange,
  RevenueChange,
  YearStoryRow,
} from '../domain/index.ts'
import { KeepUnitsTogether } from './KeepUnitsTogether.tsx'

const MARKER_LABELS: Record<string, string> = {
  unit_mistake: 'Check unit',
  revised_accounts: 'Revised',
  missing_accounts: 'No accounts',
  missing_annual_returns: 'Annual return not in file',
  late_accounts: 'Filed after 30 Nov',
  part_first_year: 'Part year',
  loan_repayment_before_registration: 'Loan date check',
  unmatched_loan_repayment: 'Unmatched repayment',
  duplicate_filing: 'Duplicate removed',
  same_id_conflict: 'ID conflict',
  unreadable_accounts_figures: 'Unreadable figures',
  filed_before_incorporation: 'Date before incorporation',
  filed_in_future: 'Future date',
  accounts_before_year_end: 'Dated before year end',
  director_joined_twice: 'Director check',
  director_left_not_on_board: 'Director check',
}

function getMarkerLabel(finding: Finding, row: YearStoryRow): string | null {
  if (finding.kind === 'mixed_units' || finding.kind === 'mixed_date_formats') {
    return null
  }
  if (finding.kind === 'unit_mistake') {
    return row.accounts?.isLikelyAdjusted ? 'Likely unit' : 'Check unit'
  }
  return MARKER_LABELS[finding.kind] ?? finding.title
}

function formatChangeText(change: RevenueChange | ProfitChange): string | null {
  if (change.status === 'none') return null
  if (change.status === 'not_comparable' || change.status === 'part_year') {
    return change.display
  }
  const likelyNote = change.usesLikelyValue ? ' (likely figure)' : ''
  if (change.comparedToFy) {
    return `${change.display} vs FY ${change.comparedToFy}${likelyNote}`
  }
  return `${change.display}${likelyNote}`
}

export function YearMarkers({
  row,
  findings,
  onJumpToFinding,
}: {
  row: YearStoryRow
  findings: Finding[]
  onJumpToFinding: (findingId: string) => void
}) {
  const markers = findings
    .filter((f) => f.financialYears.includes(row.financialYear))
    .map((f) => ({ finding: f, label: getMarkerLabel(f, row) }))
    .filter(
      (item): item is { finding: Finding; label: string } =>
        item.label !== null,
    )

  if (markers.length === 0) return null

  return (
    <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
      {markers.map(({ finding, label }) => (
        <a
          key={finding.id}
          href={`#${finding.id}`}
          onClick={(event) => {
            event.preventDefault()
            onJumpToFinding(finding.id)
          }}
          className={`inline-flex min-h-11 items-center text-[13px] font-medium underline underline-offset-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-6 ${
            finding.group === 'check'
              ? 'text-warning-ink decoration-warning/50 hover:decoration-warning'
              : 'text-accent decoration-accent/45 hover:decoration-accent'
          }`}
        >
          {label}
        </a>
      ))}
    </div>
  )
}

export function LedgerFigures({
  row,
  missingAccountsFinding,
  onJumpToFinding,
}: {
  row: YearStoryRow
  missingAccountsFinding: Finding | undefined
  onJumpToFinding: (findingId: string) => void
}) {
  const { accounts } = row
  if (accounts?.status === 'valid') {
    const revChange = formatChangeText(accounts.revenueChange)
    const profitChange = formatChangeText(accounts.profitChange)
    const isLoss = (accounts.profitRupees ?? 0) < 0

    return (
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 md:grid-cols-1 md:gap-y-2.5">
        <div>
          <dt className="text-[13px] text-muted">Revenue</dt>
          <dd className="tabular-nums text-[16px] font-semibold whitespace-nowrap text-ink">
            {accounts.revenueDisplay}
            {accounts.isLikelyAdjusted && accounts.filedRevenueDisplay ? (
              <span className="block text-[13px] font-normal whitespace-nowrap text-warning-ink">
                likely (filed {accounts.filedRevenueDisplay})
              </span>
            ) : null}
          </dd>
          {revChange ? (
            <dd className="tabular-nums text-[13px] text-muted">
              <KeepUnitsTogether text={revChange} />
            </dd>
          ) : null}
        </div>

        <div>
          <dt className="text-[13px] text-muted">Profit / loss</dt>
          <dd
            className={`tabular-nums text-[16px] font-semibold whitespace-nowrap ${
              isLoss ? 'text-loss' : 'text-profit'
            }`}
          >
            {accounts.profitDisplay}
            {isLoss ? ' loss' : ''}
            {accounts.isLikelyAdjusted && accounts.filedProfitDisplay ? (
              <span className="block text-[13px] font-normal whitespace-nowrap text-warning-ink">
                likely (filed {accounts.filedProfitDisplay})
              </span>
            ) : null}
          </dd>
          {profitChange ? (
            <dd className="tabular-nums text-[13px] text-muted">
              <KeepUnitsTogether text={profitChange} />
            </dd>
          ) : null}
        </div>

        {accounts.marginDisplay ? (
          <div className="col-span-2 md:col-span-1">
            <dt className="sr-only">Profit margin</dt>
            <dd className="tabular-nums text-[13px] text-muted">
              {accounts.marginDisplay} margin
            </dd>
          </div>
        ) : null}
      </dl>
    )
  }

  if (accounts?.status === 'unreadable_figures') {
    return (
      <p className="text-[15px] font-medium text-warning-ink">
        Figures unreadable (left out of totals)
      </p>
    )
  }

  if (missingAccountsFinding) {
    return (
      <a
        href={`#${missingAccountsFinding.id}`}
        onClick={(event) => {
          event.preventDefault()
          onJumpToFinding(missingAccountsFinding.id)
        }}
        className="inline-flex min-h-11 items-center text-[15px] text-warning-ink underline decoration-warning/50 underline-offset-4 hover:decoration-warning focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-0"
      >
        No accounts in this file
      </a>
    )
  }

  return <p className="text-[15px] text-muted">No accounts in this file</p>
}
