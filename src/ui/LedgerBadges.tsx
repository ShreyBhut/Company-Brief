import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import type {
  ChartBarDatum,
  Finding,
  ProfitChange,
  RevenueChange,
  YearStoryRow,
} from '../domain/index.ts'
import { HATCH_STYLE } from './chartStyles.ts'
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

export function ChangeLine({
  change,
  showLikelySuffix,
}: {
  change: RevenueChange | ProfitChange
  showLikelySuffix: boolean
}) {
  if (change.status === 'none') return null
  const direction = getChangeDirection(change)
  const Icon =
    direction === 'up'
      ? ArrowUpRight
      : direction === 'down'
        ? ArrowDownRight
        : Minus
  const pillClass =
    direction === 'up'
      ? 'bg-[#edf7f2] text-profit'
      : direction === 'down'
        ? 'bg-[#fdf2f1] text-loss'
        : 'bg-wash text-muted'
  const showCompared =
    change.status !== 'not_comparable' &&
    change.status !== 'part_year' &&
    change.comparedToFy !== null
  const likelyNote =
    showLikelySuffix &&
    change.status !== 'not_comparable' &&
    change.status !== 'part_year' &&
    change.usesLikelyValue
      ? ' (likely figure)'
      : ''

  return (
    <dd className="tabular-nums mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] leading-snug text-muted">
      <span
        className={`inline-flex items-center gap-0.5 rounded-[4px] px-1.5 py-0.5 font-semibold ${pillClass}`}
      >
        <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
        <span>
          <KeepUnitsTogether text={change.display} />
        </span>
      </span>{' '}
      {showCompared ? (
        <span className="min-w-0 [overflow-wrap:anywhere]">
          <KeepUnitsTogether
            text={`vs FY ${change.comparedToFy}${likelyNote}`}
          />
        </span>
      ) : likelyNote ? (
        <span>{likelyNote.trim()}</span>
      ) : null}
    </dd>
  )
}

export function MiniShareBar({
  bar,
  kind,
  isLikelyAdjusted,
}: {
  bar: ChartBarDatum | undefined
  kind: 'revenue' | 'profit' | 'loss'
  isLikelyAdjusted: boolean
}) {
  if (!bar || !bar.hasBar) return null
  const trackClass =
    kind === 'profit'
      ? 'bg-[#edf7f2]'
      : kind === 'loss'
        ? 'bg-[#fdf2f1]'
        : 'bg-wash'
  const fillClass =
    kind === 'profit'
      ? isLikelyAdjusted
        ? 'border border-profit'
        : 'bg-profit'
      : kind === 'loss'
        ? isLikelyAdjusted
          ? 'border border-loss'
          : 'bg-loss'
        : isLikelyAdjusted
          ? 'border border-navy'
          : 'bg-navy'
  const style = {
    width: `${Math.min(100, bar.barPct)}%`,
    minWidth: bar.minBarPx > 0 ? '4px' : undefined,
    ...(isLikelyAdjusted ? HATCH_STYLE[kind] : {}),
  }

  return (
    <div
      aria-hidden="true"
      className={`mt-2 h-1.5 w-full overflow-hidden rounded-[2px] ${trackClass}`}
    >
      <div className={`h-full rounded-[2px] ${fillClass}`} style={style} />
    </div>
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
    <div className="relative z-10 flex flex-wrap gap-x-1.5 gap-y-0 lg:gap-1.5">
      {markers.map(({ finding, label }) => (
        <a
          key={finding.id}
          href={`#${finding.id}`}
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            onJumpToFinding(finding.id)
          }}
          className="group inline-flex min-h-11 items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-6"
        >
          <span
            className={`inline-flex min-h-6 items-center rounded-[4px] border px-2 text-[13px] leading-tight font-medium transition-colors ${
              finding.group === 'check'
                ? 'border-warning/30 bg-warning-bg text-warning-ink group-hover:border-warning'
                : 'border-accent/25 bg-surface text-accent group-hover:border-accent/60'
            }`}
          >
            {label}
          </span>
        </a>
      ))}
    </div>
  )
}
