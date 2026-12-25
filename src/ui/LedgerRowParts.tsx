import { ChevronRight, FileX2, Minus } from 'lucide-react'
import type { ChartYearColumn, Finding, YearStoryRow } from '../domain/index.ts'
import { KeepUnitsTogether } from './KeepUnitsTogether.tsx'
import { ChangeLine, MiniShareBar } from './LedgerBadges.tsx'

export { YearMarkers } from './LedgerBadges.tsx'

export function LedgerFigures({
  row,
  chartColumn,
  missingAccountsFinding,
  onJumpToFinding,
}: {
  row: YearStoryRow
  chartColumn?: ChartYearColumn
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
        <dl className="grid grid-cols-2 gap-4">
          <div className="min-w-0">
            <dt className="text-[13px] font-medium text-muted">Revenue</dt>
            <dd className="tabular-nums mt-0.5 text-[21px] leading-tight font-bold tracking-[-0.025em] whitespace-nowrap text-ink sm:text-[22px]">
              {accounts.revenueDisplay}
              {accounts.isLikelyAdjusted && accounts.filedRevenueDisplay ? (
                <span className="mt-0.5 block text-[13px] font-medium tracking-normal whitespace-nowrap text-warning-ink">
                  likely (filed {accounts.filedRevenueDisplay})
                </span>
              ) : null}
            </dd>
            <MiniShareBar
              bar={chartColumn?.revenue}
              kind="revenue"
              isLikelyAdjusted={accounts.isLikelyAdjusted}
            />
            {sharedPartYearNote ? null : (
              <ChangeLine
                change={accounts.revenueChange}
                showLikelySuffix={showLikelySuffix}
              />
            )}
          </div>

          <div className="min-w-0">
            <dt className="text-[13px] font-medium text-muted">
              Profit / loss
            </dt>
            <dd
              className={`tabular-nums mt-0.5 text-[21px] leading-tight font-bold tracking-[-0.025em] whitespace-nowrap sm:text-[22px] ${
                isLoss ? 'text-loss' : 'text-profit'
              }`}
            >
              {accounts.profitDisplay}
              {isLoss ? ' loss' : ''}
              {accounts.isLikelyAdjusted && accounts.filedProfitDisplay ? (
                <span className="mt-0.5 block text-[13px] font-medium tracking-normal whitespace-nowrap text-warning-ink">
                  likely (filed {accounts.filedProfitDisplay})
                </span>
              ) : null}
            </dd>
            <MiniShareBar
              bar={chartColumn?.profit}
              kind={isLoss ? 'loss' : 'profit'}
              isLikelyAdjusted={accounts.isLikelyAdjusted}
            />
            {sharedPartYearNote ? null : (
              <ChangeLine
                change={accounts.profitChange}
                showLikelySuffix={showLikelySuffix}
              />
            )}
          </div>
        </dl>

        {sharedPartYearNote ? (
          <p className="mt-2.5 flex items-start gap-1.5 rounded-[4px] bg-wash/70 px-2.5 py-1.5 text-[13px] leading-snug text-muted">
            <Minus
              aria-hidden="true"
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted"
            />
            <span className="min-w-0 [overflow-wrap:anywhere]">
              <KeepUnitsTogether text={sharedPartYearNote} />
            </span>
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
