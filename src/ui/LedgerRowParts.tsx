import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  FileX2,
  Minus,
} from 'lucide-react'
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

function formatChangeText(
  change: RevenueChange | ProfitChange,
  showLikelySuffix: boolean,
): string | null {
  if (change.status === 'none') return null
  if (change.status === 'not_comparable' || change.status === 'part_year') {
    return change.display
  }
  const likelyNote =
    showLikelySuffix && change.usesLikelyValue ? ' (likely figure)' : ''
  if (change.comparedToFy) {
    return `${change.display} vs FY ${change.comparedToFy}${likelyNote}`
  }
  return `${change.display}${likelyNote}`
}

function getChangeDirection(
  change: RevenueChange | ProfitChange,
): 'up' | 'down' | 'flat' | null {
  if (change.status === 'none') return null
  if (change.status === 'loss_to_profit') return 'up'
  if (change.status === 'profit_to_loss') return 'down'
  if (change.status === 'both_loss') {
    return change.display.includes('narrowed') ? 'up' : 'down'
  }
  if (change.status === 'computed' && change.pct !== null) {
    if (change.pct > 0) return 'up'
    if (change.pct < 0) return 'down'
    return 'flat'
  }
  return 'flat'
}

function ChangeLine({
  change,
  showLikelySuffix,
}: {
  change: RevenueChange | ProfitChange
  showLikelySuffix: boolean
}) {
  const text = formatChangeText(change, showLikelySuffix)
  if (!text) return null
  const direction = getChangeDirection(change)
  const Icon =
    direction === 'up'
      ? ArrowUpRight
      : direction === 'down'
        ? ArrowDownRight
        : Minus
  const toneClass =
    direction === 'up'
      ? 'text-profit'
      : direction === 'down'
        ? 'text-loss'
        : 'text-muted'

  return (
    <dd className="mt-1 flex items-start gap-1 text-[13px] leading-snug text-muted tabular-nums">
      <Icon
        aria-hidden="true"
        className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${toneClass}`}
      />
      <span className="min-w-0 [overflow-wrap:anywhere]">
        <KeepUnitsTogether text={text} />
      </span>
    </dd>
  )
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
    <div className="flex flex-wrap gap-x-1.5 gap-y-0 lg:gap-1.5">
      {markers.map(({ finding, label }) => (
        <a
          key={finding.id}
          href={`#${finding.id}`}
          onClick={(event) => {
            event.preventDefault()
            onJumpToFinding(finding.id)
          }}
          className="group inline-flex min-h-11 items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-6"
        >
          <span
            className={`inline-flex min-h-6 items-center rounded-[4px] border px-2 text-[13px] leading-tight font-medium transition-colors ${
              finding.group === 'check'
                ? 'border-warning/30 bg-warning-bg text-warning-ink group-hover:border-warning'
                : 'border-accent/25 bg-wash text-accent group-hover:border-accent/60'
            }`}
          >
            {label}
          </span>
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
    const isLoss = (accounts.profitRupees ?? 0) < 0
    const showLikelySuffix = !accounts.isLikelyAdjusted
    const sharedPartYearNote =
      accounts.revenueChange.status === 'part_year' &&
      accounts.profitChange.status === 'part_year' &&
      accounts.revenueChange.display === accounts.profitChange.display
        ? accounts.revenueChange.display
        : null

    return (
      <div>
        <dl className="grid grid-cols-2 gap-3">
          <div className="min-w-0">
            <dt className="text-[13px] text-muted">Revenue</dt>
            <dd className="tabular-nums mt-0.5 text-[16px] font-semibold whitespace-nowrap text-ink">
              {accounts.revenueDisplay}
              {accounts.isLikelyAdjusted && accounts.filedRevenueDisplay ? (
                <span className="mt-0.5 block text-[13px] font-normal whitespace-nowrap text-warning-ink">
                  likely (filed {accounts.filedRevenueDisplay})
                </span>
              ) : null}
            </dd>
            {sharedPartYearNote ? null : (
              <ChangeLine
                change={accounts.revenueChange}
                showLikelySuffix={showLikelySuffix}
              />
            )}
          </div>

          <div className="min-w-0">
            <dt className="text-[13px] text-muted">Profit / loss</dt>
            <dd
              className={`tabular-nums mt-0.5 text-[16px] font-semibold whitespace-nowrap ${
                isLoss ? 'text-loss' : 'text-profit'
              }`}
            >
              {accounts.profitDisplay}
              {isLoss ? ' loss' : ''}
              {accounts.isLikelyAdjusted && accounts.filedProfitDisplay ? (
                <span className="mt-0.5 block text-[13px] font-normal whitespace-nowrap text-warning-ink">
                  likely (filed {accounts.filedProfitDisplay})
                </span>
              ) : null}
            </dd>
            {sharedPartYearNote ? null : (
              <ChangeLine
                change={accounts.profitChange}
                showLikelySuffix={showLikelySuffix}
              />
            )}
          </div>
        </dl>

        {sharedPartYearNote ? (
          <p className="mt-2 flex items-start gap-1 text-[13px] leading-snug text-muted">
            <Minus
              aria-hidden="true"
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted"
            />
            <span className="min-w-0 [overflow-wrap:anywhere]">
              <KeepUnitsTogether text={sharedPartYearNote} />
            </span>
          </p>
        ) : null}

        {accounts.marginDisplay ? (
          <p className="tabular-nums mt-2 border-t border-line/60 pt-1.5 text-[13px] text-muted">
            {accounts.marginDisplay} margin
          </p>
        ) : null}
      </div>
    )
  }

  if (accounts?.status === 'unreadable_figures') {
    return (
      <p className="rounded-[6px] border border-dashed border-warning/50 bg-warning-bg px-3 py-2.5 text-[14px] font-medium text-warning-ink">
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
        className="group flex min-h-11 items-center gap-2 rounded-[6px] border border-dashed border-warning/50 bg-warning-bg/70 px-3 py-2 text-[14px] font-medium text-warning-ink transition-colors hover:border-warning hover:bg-warning-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <FileX2 className="h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
        <span className="min-w-0 flex-1">No accounts in this file</span>
        <ChevronRight
          className="h-4 w-4 shrink-0 text-warning/70 transition-colors group-hover:text-warning"
          aria-hidden="true"
        />
      </a>
    )
  }

  return (
    <div className="flex min-h-11 items-center gap-2 rounded-[6px] border border-dashed border-line bg-surface px-3 py-2 text-[14px] text-muted">
      <FileX2 className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
      <span>No accounts in this file</span>
    </div>
  )
}
