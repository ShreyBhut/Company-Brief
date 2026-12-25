import type { CSSProperties } from 'react'
import type {
  ChartBarDatum,
  ChartScale,
  ChartYearColumn,
} from '../domain/index.ts'
import { HATCH_STYLE } from './chartStyles.ts'

function MobileMarkerLink({
  findingId,
  label,
  tone = 'muted',
  compact = false,
  onJumpToFinding,
}: {
  findingId: string
  label: string
  tone?: 'muted' | 'warning'
  compact?: boolean
  onJumpToFinding?: (findingId: string) => void
}) {
  const colorClass =
    tone === 'warning'
      ? 'text-warning-ink decoration-warning/50'
      : 'text-accent decoration-accent/45'

  return (
    <a
      href={`#${findingId}`}
      onClick={(event) => {
        if (onJumpToFinding) {
          event.preventDefault()
          onJumpToFinding(findingId)
        }
      }}
      className={`relative z-10 inline-flex min-h-11 items-center text-left text-[13px] leading-tight font-medium underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${compact ? '-my-2.5' : 'px-1'} ${colorClass}`}
    >
      {label}
    </a>
  )
}

function MobileRowValue({
  bar,
  isLikelyAdjusted,
  isCheckUnit,
  tone,
}: {
  bar: ChartBarDatum
  isLikelyAdjusted: boolean
  isCheckUnit: boolean
  tone: 'revenue' | 'profit'
}) {
  const valueTone =
    tone === 'revenue' ? 'text-ink' : bar.isLoss ? 'text-loss' : 'text-profit'

  return (
    <div className="w-[6.75rem] shrink-0 text-right">
      <div
        className={`tabular-nums text-[14px] font-semibold whitespace-nowrap ${valueTone}`}
      >
        {bar.display}
        {bar.isLoss ? ' loss' : ''}
      </div>
      {isLikelyAdjusted && bar.filedDisplay ? (
        <div className="tabular-nums text-[13px] text-warning-ink">
          likely, filed{' '}
          <span className="whitespace-nowrap">{bar.filedDisplay}</span>
        </div>
      ) : null}
      {isCheckUnit ? (
        <div className="text-[13px] font-medium text-warning-ink">
          check unit
        </div>
      ) : null}
    </div>
  )
}

export function MobileChartRow({
  col,
  metric,
  scale,
  onSelectFiling,
  onJumpToFinding,
}: {
  col: ChartYearColumn
  metric: 'revenue' | 'profit'
  scale: ChartScale
  onSelectFiling?: (filingId: string, filingIndex?: number) => void
  onJumpToFinding?: (findingId: string) => void
}) {
  const bar = metric === 'revenue' ? col.revenue : col.profit
  const { findingMarkers } = col

  if (col.status !== 'valid' || !col.filingId) {
    const fallbackFindingId =
      col.status === 'no_accounts'
        ? findingMarkers.missingAccountsId
        : findingMarkers.unreadableId
    return (
      <div className="flex min-h-11 items-center justify-between gap-2 border-b border-line/70 py-2">
        <div className="w-[4.5rem] shrink-0">
          <div className="tabular-nums text-[14px] font-medium whitespace-nowrap text-ink">
            {col.financialYear}
          </div>
        </div>
        <div className="flex-1 text-right text-[14px] text-muted">
          {fallbackFindingId ? (
            <MobileMarkerLink
              findingId={fallbackFindingId}
              label={bar.display}
              tone="warning"
              onJumpToFinding={onJumpToFinding}
            />
          ) : (
            bar.display
          )}
        </div>
      </div>
    )
  }

  const kind: 'revenue' | 'profit' | 'loss' =
    metric === 'revenue' ? 'revenue' : bar.isLoss ? 'loss' : 'profit'

  const fillClass =
    kind === 'revenue'
      ? col.isLikelyAdjusted
        ? 'border border-navy'
        : 'bg-navy'
      : kind === 'profit'
        ? col.isLikelyAdjusted
          ? 'border border-profit'
          : 'bg-profit'
        : col.isLikelyAdjusted
          ? 'border border-loss'
          : 'bg-loss'

  const barStyle: CSSProperties =
    metric === 'revenue'
      ? {
          left: '0%',
          width: `${bar.barPct}%`,
          minWidth: bar.hasBar ? `${bar.minBarPx}px` : undefined,
          ...(col.isLikelyAdjusted ? HATCH_STYLE.revenue : {}),
        }
      : bar.isLoss
        ? {
            right: `${100 - scale.zeroFromLeftPct}%`,
            width: `${bar.barPct}%`,
            minWidth: bar.hasBar ? `${bar.minBarPx}px` : undefined,
            ...(col.isLikelyAdjusted ? HATCH_STYLE.loss : {}),
          }
        : {
            left: `${scale.zeroFromLeftPct}%`,
            width: `${bar.barPct}%`,
            minWidth: bar.hasBar ? `${bar.minBarPx}px` : undefined,
            ...(col.isLikelyAdjusted ? HATCH_STYLE.profit : {}),
          }

  const hasMarkers = Boolean(
    (col.isRevised && findingMarkers.revisedId) ||
    findingMarkers.unitMistakeId ||
    findingMarkers.unreadableId,
  )

  return (
    <div className="border-b border-line/70 py-1.5">
      <div className="relative flex min-h-11 items-center py-0.5">
        <button
          type="button"
          aria-label={bar.ariaLabel}
          onClick={() =>
            onSelectFiling?.(
              col.filingId as string,
              col.filingIndex ?? undefined,
            )
          }
          className="absolute inset-0 cursor-pointer rounded-[4px] transition-colors hover:bg-wash/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        />
        <div className="pointer-events-none relative flex w-full items-center gap-2">
          <div className="w-[4.75rem] shrink-0">
            <div className="tabular-nums text-[14px] leading-tight font-medium whitespace-nowrap text-ink">
              {col.financialYear}
            </div>
            {col.isRevised && !findingMarkers.revisedId ? (
              <div className="text-[13px] leading-tight font-medium text-muted">
                Revised
              </div>
            ) : null}
          </div>

          <div className="relative h-5 min-w-0 flex-1 bg-wash/60">
            <div
              className="absolute inset-y-0 border-l border-ink/40"
              style={{
                left: metric === 'revenue' ? '0%' : `${scale.zeroFromLeftPct}%`,
              }}
            />
            {bar.hasBar ? (
              <div
                className={`absolute inset-y-1 rounded-[2px] ${fillClass}`}
                style={barStyle}
              />
            ) : null}
          </div>

          <MobileRowValue
            bar={bar}
            isLikelyAdjusted={col.isLikelyAdjusted}
            isCheckUnit={col.isCheckUnit}
            tone={metric}
          />
        </div>
      </div>

      {hasMarkers ? (
        <div className="-mt-1 flex flex-wrap items-center gap-x-3 gap-y-0 pb-0.5">
          {col.isRevised && findingMarkers.revisedId ? (
            <MobileMarkerLink
              findingId={findingMarkers.revisedId}
              label="Revised"
              compact
              onJumpToFinding={onJumpToFinding}
            />
          ) : null}
          {findingMarkers.unitMistakeId ? (
            <MobileMarkerLink
              findingId={findingMarkers.unitMistakeId}
              label={
                col.isLikelyAdjusted ? 'Probable unit mistake' : 'Check unit'
              }
              tone="warning"
              compact
              onJumpToFinding={onJumpToFinding}
            />
          ) : null}
          {findingMarkers.unreadableId ? (
            <MobileMarkerLink
              findingId={findingMarkers.unreadableId}
              label="Check figures"
              tone="warning"
              compact
              onJumpToFinding={onJumpToFinding}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
