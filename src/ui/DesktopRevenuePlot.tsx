import type { CSSProperties } from 'react'
import type { ChartScale, ChartYearColumn } from '../domain/index.ts'
import { HATCH_STYLE } from './chartStyles.ts'

function RevenueColumnCell({
  col,
  onSelectFiling,
}: {
  col: ChartYearColumn
  onSelectFiling?: (filingId: string, filingIndex?: number) => void
}) {
  const bar = col.revenue
  if (col.status !== 'valid' || !col.filingId) {
    return (
      <div className="relative h-[200px] px-1">
        <div className="absolute inset-x-1 top-[42px] h-[156px]">
          <div className="absolute inset-x-0 bottom-[6px] text-center text-[12px] text-muted">
            {bar.display}
          </div>
        </div>
      </div>
    )
  }

  const labelBottom = bar.hasBar
    ? `calc(max(${bar.barPct}%, ${bar.minBarPx}px) + 6px)`
    : '6px'
  const style: CSSProperties = {
    height: `${bar.barPct}%`,
    minHeight: bar.hasBar ? `${bar.minBarPx}px` : undefined,
    ...(col.isLikelyAdjusted ? HATCH_STYLE.revenue : {}),
  }

  return (
    <div className="relative h-[200px] px-1.5">
      <button
        type="button"
        aria-label={bar.ariaLabel}
        onClick={() =>
          onSelectFiling?.(col.filingId as string, col.filingIndex ?? undefined)
        }
        className="group relative block h-full w-full cursor-pointer rounded-[4px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <div className="absolute inset-x-0 top-[42px] h-[156px]">
          {bar.hasBar ? (
            <div
              className={`absolute inset-x-3 bottom-0 rounded-t-[2px] transition-opacity group-hover:opacity-85 ${
                col.isLikelyAdjusted ? 'border border-navy' : 'bg-navy'
              }`}
              style={style}
            />
          ) : null}
        </div>
      </button>

      <div className="pointer-events-none absolute inset-x-1 top-[42px] h-[156px]">
        <div
          className="absolute inset-x-0 text-center"
          style={{ bottom: labelBottom }}
        >
          <div className="tabular-nums text-[12px] leading-tight font-semibold whitespace-nowrap text-ink">
            {bar.display}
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
        </div>
      </div>
    </div>
  )
}

export function DesktopRevenuePlot({
  years,
  scale,
  onSelectFiling,
}: {
  years: ChartYearColumn[]
  scale: ChartScale
  onSelectFiling?: (filingId: string, filingIndex?: number) => void
}) {
  const columnTemplate = `4.5rem repeat(${years.length}, minmax(5.75rem, 1fr))`

  return (
    <div>
      <h3 className="mb-1 text-[15px] font-semibold text-ink">Revenue</h3>

      <div
        className="grid items-stretch"
        style={{ gridTemplateColumns: columnTemplate }}
      >
        <div className="relative h-[200px] pr-2">
          <div className="relative mt-[42px] h-[156px]">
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
          className="relative grid h-[200px]"
          style={{
            gridColumn: `2 / span ${years.length}`,
            gridTemplateColumns: `repeat(${years.length}, minmax(5.75rem, 1fr))`,
          }}
        >
          <div className="pointer-events-none absolute inset-x-0 top-[42px] h-[156px]">
            {scale.ticks.map((tick) => (
              <div
                key={tick.valueRupees}
                className={`absolute inset-x-0 border-t ${
                  tick.isZero ? 'border-ink/35' : 'border-line/60'
                }`}
                style={{ bottom: `${tick.offsetPct}%` }}
              />
            ))}
          </div>

          {years.map((col) => (
            <RevenueColumnCell
              key={col.financialYear}
              col={col}
              onSelectFiling={onSelectFiling}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
