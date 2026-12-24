import type { CSSProperties } from 'react'
import type {
  ChartBarDatum,
  ChartScale,
  ChartYearColumn,
} from '../domain/index.ts'
import { HATCH_STYLE } from './chartStyles.ts'

function ProfitBarLabel({
  col,
  bar,
}: {
  col: ChartYearColumn
  bar: ChartBarDatum
}) {
  return (
    <>
      <div
        className={`tabular-nums text-[12px] leading-tight font-semibold whitespace-nowrap ${
          bar.isLoss ? 'text-loss' : 'text-profit'
        }`}
      >
        {bar.display}
        {bar.isLoss ? ' loss' : ''}
      </div>
      {col.isLikelyAdjusted && bar.filedDisplay ? (
        <div className="tabular-nums text-[11px] leading-tight text-warning-ink">
          <div>likely</div>
          <div className="whitespace-nowrap">filed {bar.filedDisplay}</div>
        </div>
      ) : null}
      {col.isCheckUnit ? (
        <div className="text-[11px] leading-tight font-medium text-warning-ink">
          check unit
        </div>
      ) : null}
    </>
  )
}

function ProfitColumnCell({
  col,
  zeroFromTopPct,
  zeroFromBottomPct,
  onSelectFiling,
}: {
  col: ChartYearColumn
  zeroFromTopPct: number
  zeroFromBottomPct: number
  onSelectFiling?: (filingId: string, filingIndex?: number) => void
}) {
  const bar = col.profit
  if (col.status !== 'valid' || !col.filingId) {
    return (
      <div className="relative h-[216px] px-1">
        <div className="absolute inset-x-1 top-[40px] h-[148px]">
          <div
            className="absolute inset-x-0 text-center text-[12px] text-muted"
            style={{ bottom: `calc(${zeroFromBottomPct}% + 6px)` }}
          >
            {bar.display}
          </div>
        </div>
      </div>
    )
  }

  const kind = bar.isLoss ? 'loss' : 'profit'
  const fillClass =
    kind === 'profit'
      ? col.isLikelyAdjusted
        ? 'border border-profit'
        : 'bg-profit'
      : col.isLikelyAdjusted
        ? 'border border-loss'
        : 'bg-loss'

  const barStyle: CSSProperties = bar.isLoss
    ? {
        top: `${zeroFromTopPct}%`,
        height: `${bar.barPct}%`,
        minHeight: bar.hasBar ? `${bar.minBarPx}px` : undefined,
        ...(col.isLikelyAdjusted ? HATCH_STYLE.loss : {}),
      }
    : {
        bottom: `${zeroFromBottomPct}%`,
        height: `${bar.barPct}%`,
        minHeight: bar.hasBar ? `${bar.minBarPx}px` : undefined,
        ...(col.isLikelyAdjusted ? HATCH_STYLE.profit : {}),
      }

  const labelPosStyle: CSSProperties = bar.isLoss
    ? {
        top: `calc(${zeroFromTopPct}% + max(${bar.barPct}%, ${bar.minBarPx}px) + 6px)`,
      }
    : {
        bottom: bar.hasBar
          ? `calc(${zeroFromBottomPct}% + max(${bar.barPct}%, ${bar.minBarPx}px) + 6px)`
          : `calc(${zeroFromBottomPct}% + 6px)`,
      }

  return (
    <div className="relative h-[216px] px-1.5">
      <button
        type="button"
        aria-label={bar.ariaLabel}
        onClick={() =>
          onSelectFiling?.(col.filingId as string, col.filingIndex ?? undefined)
        }
        className="group relative block h-full w-full cursor-pointer rounded-[4px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <div className="absolute inset-x-0 top-[40px] h-[148px]">
          {bar.hasBar ? (
            <div
              className={`absolute inset-x-3 transition-opacity group-hover:opacity-85 ${
                bar.isLoss ? 'rounded-b-[2px]' : 'rounded-t-[2px]'
              } ${fillClass}`}
              style={barStyle}
            />
          ) : null}
        </div>
      </button>

      <div className="pointer-events-none absolute inset-x-1 top-[40px] h-[148px]">
        <div className="absolute inset-x-0 text-center" style={labelPosStyle}>
          <ProfitBarLabel col={col} bar={bar} />
        </div>
      </div>
    </div>
  )
}

export function DesktopProfitPlot({
  years,
  scale,
  onSelectFiling,
}: {
  years: ChartYearColumn[]
  scale: ChartScale
  onSelectFiling?: (filingId: string, filingIndex?: number) => void
}) {
  const columnTemplate = `4.5rem repeat(${years.length}, minmax(5.75rem, 1fr))`
  const zeroFromBottomPct = 100 - scale.zeroFromTopPct

  return (
    <div className="mt-5">
      <h3 className="mb-1 text-[15px] font-semibold text-ink">
        Profit and loss
      </h3>

      <div
        className="grid items-stretch"
        style={{ gridTemplateColumns: columnTemplate }}
      >
        <div className="relative h-[216px] pr-2">
          <div className="relative mt-[40px] h-[148px]">
            {scale.ticks.map((tick) => (
              <span
                key={tick.valueRupees}
                className="tabular-nums absolute right-2 text-[12px] whitespace-nowrap text-muted"
                style={{
                  bottom: `${tick.offsetPct}%`,
                  transform: 'translateY(50%)',
                }}
              >
                {tick.label}
              </span>
            ))}
          </div>
        </div>

        <div
          className="relative grid h-[216px]"
          style={{
            gridColumn: `2 / span ${years.length}`,
            gridTemplateColumns: `repeat(${years.length}, minmax(5.75rem, 1fr))`,
          }}
        >
          <div className="pointer-events-none absolute inset-x-0 top-[40px] h-[148px]">
            {scale.ticks.map((tick) => (
              <div
                key={tick.valueRupees}
                className={`absolute inset-x-0 border-t ${
                  tick.isZero ? 'border-ink/40' : 'border-line/60'
                }`}
                style={{ bottom: `${tick.offsetPct}%` }}
              />
            ))}
          </div>

          {years.map((col) => (
            <ProfitColumnCell
              key={col.financialYear}
              col={col}
              zeroFromTopPct={scale.zeroFromTopPct}
              zeroFromBottomPct={zeroFromBottomPct}
              onSelectFiling={onSelectFiling}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
