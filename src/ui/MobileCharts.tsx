import type { CSSProperties } from 'react'
import type {
  ChartBarDatum,
  ChartScale,
  ChartYearColumn,
  FinancialChartsModel,
} from '../domain/index.ts'
import { HATCH_STYLE } from './chartStyles.ts'

type MobileChartsProps = {
  model: FinancialChartsModel
  onSelectFiling?: (filingId: string) => void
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
      <div className={`tabular-nums text-[14px] font-semibold ${valueTone}`}>
        {bar.display}
        {bar.isLoss ? ' loss' : ''}
      </div>
      {isLikelyAdjusted && bar.filedDisplay ? (
        <div className="tabular-nums text-[12px] text-warning-ink">
          likely, filed {bar.filedDisplay}
        </div>
      ) : null}
      {isCheckUnit ? (
        <div className="text-[12px] font-medium text-warning-ink">
          check unit
        </div>
      ) : null}
    </div>
  )
}

function MobileRow({
  col,
  metric,
  scale,
  onSelectFiling,
}: {
  col: ChartYearColumn
  metric: 'revenue' | 'profit'
  scale: ChartScale
  onSelectFiling?: (filingId: string) => void
}) {
  const bar = metric === 'revenue' ? col.revenue : col.profit

  if (col.status !== 'valid' || !col.filingId) {
    return (
      <div className="flex min-h-11 items-center justify-between gap-2 border-b border-line/70 py-2">
        <div className="w-[4.5rem] shrink-0">
          <div className="tabular-nums text-[14px] font-medium text-ink">
            {col.financialYear}
          </div>
        </div>
        <div className="flex-1 text-right text-[14px] text-muted">
          {bar.display}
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

  return (
    <div className="relative flex min-h-11 items-center border-b border-line/70 py-2">
      <button
        type="button"
        aria-label={bar.ariaLabel}
        onClick={() => onSelectFiling?.(col.filingId as string)}
        className="absolute inset-0 cursor-pointer rounded-[4px] transition-colors hover:bg-wash/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
      <div className="pointer-events-none relative flex w-full items-center gap-2">
        <div className="w-[4.5rem] shrink-0">
          <div className="tabular-nums text-[14px] font-medium text-ink">
            {col.financialYear}
          </div>
          {col.isRevised ? (
            <div className="text-[11px] font-medium text-muted">Revised</div>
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
  )
}

export function MobileCharts({ model, onSelectFiling }: MobileChartsProps) {
  return (
    <div data-testid="mobile-charts" className="space-y-8 sm:hidden">
      <div>
        <h3 className="mb-2 border-b border-line pb-1.5 text-[16px] font-semibold text-ink">
          Revenue
        </h3>
        <div>
          {model.years.map((col) => (
            <MobileRow
              key={col.financialYear}
              col={col}
              metric="revenue"
              scale={model.revenueScale}
              onSelectFiling={onSelectFiling}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 border-b border-line pb-1.5 text-[16px] font-semibold text-ink">
          Profit and loss
        </h3>
        <div>
          {model.years.map((col) => (
            <MobileRow
              key={col.financialYear}
              col={col}
              metric="profit"
              scale={model.profitScale}
              onSelectFiling={onSelectFiling}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
