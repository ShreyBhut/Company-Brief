import type { CSSProperties } from 'react'
import type { YearStoryRow } from '../domain/index.ts'
import { HATCH_STYLE } from './chartStyles.ts'

const MAX_TREND_YEARS = 10

function getTrendSlice(years: YearStoryRow[]): YearStoryRow[] {
  return years.slice(-MAX_TREND_YEARS)
}

function TrendLabels({ years }: { years: YearStoryRow[] }) {
  const first = years[0]?.financialYear
  const last = years[years.length - 1]?.financialYear
  if (!first) return null
  return (
    <div className="mt-1 flex items-center justify-between gap-2 text-[13px] leading-none text-muted tabular-nums">
      <span>{first}</span>
      {last && last !== first ? <span>{last}</span> : null}
    </div>
  )
}

export function RevenueTrendBars({ years }: { years: YearStoryRow[] }) {
  const slice = getTrendSlice(years)
  if (slice.length === 0) return null

  const values = slice.map((row) =>
    row.accounts?.status === 'valid' ? row.accounts.revenueRupees : null,
  )
  const maxRevenue = values.reduce<number>(
    (max, val) => (val !== null && val > max ? val : max),
    0,
  )
  if (maxRevenue <= 0) return null

  const firstFy = slice[0]?.financialYear ?? ''
  const lastFy = slice[slice.length - 1]?.financialYear ?? firstFy
  const ariaLabel =
    firstFy === lastFy
      ? `Revenue trend for FY ${firstFy}`
      : `Revenue trend from FY ${firstFy} to FY ${lastFy}`

  return (
    <figure className="mt-2.5 max-w-[14rem]" aria-label={ariaLabel}>
      <div
        className="grid h-8 items-end gap-1 border-b border-ink/25 pb-px"
        style={{
          gridTemplateColumns: `repeat(${slice.length}, minmax(0, 1fr))`,
        }}
      >
        {slice.map((row, index) => {
          const val = values[index]
          if (val === null || val === undefined || val <= 0) {
            return <div key={row.financialYear} className="h-full" />
          }
          const heightPct = (val / maxRevenue) * 100
          const isLikely = row.accounts?.isLikelyAdjusted ?? false
          const style: CSSProperties = {
            height: `${heightPct}%`,
            minHeight: '2px',
            ...(isLikely ? HATCH_STYLE.revenue : {}),
          }
          return (
            <div
              key={row.financialYear}
              className="flex h-full items-end justify-center"
            >
              <div
                className={`w-full rounded-t-[1px] ${
                  isLikely ? 'border border-navy' : 'bg-navy'
                }`}
                style={style}
              />
            </div>
          )
        })}
      </div>
      <TrendLabels years={slice} />
    </figure>
  )
}

export function ProfitTrendBars({ years }: { years: YearStoryRow[] }) {
  const slice = getTrendSlice(years)
  if (slice.length === 0) return null

  const values = slice.map((row) =>
    row.accounts?.status === 'valid' ? row.accounts.profitRupees : null,
  )
  const maxPos = values.reduce<number>(
    (max, val) => (val !== null && val > max ? val : max),
    0,
  )
  const maxNeg = values.reduce<number>(
    (max, val) => (val !== null && val < 0 && -val > max ? -val : max),
    0,
  )
  const totalSpan = maxPos + maxNeg
  if (totalSpan <= 0) return null

  const zeroFromTopPct = (maxPos / totalSpan) * 100
  const zeroFromBottomPct = 100 - zeroFromTopPct
  const firstFy = slice[0]?.financialYear ?? ''
  const lastFy = slice[slice.length - 1]?.financialYear ?? firstFy
  const ariaLabel =
    firstFy === lastFy
      ? `Profit and loss trend for FY ${firstFy}`
      : `Profit and loss trend from FY ${firstFy} to FY ${lastFy}`

  return (
    <figure className="mt-2.5 max-w-[14rem]" aria-label={ariaLabel}>
      <div className="relative h-8">
        <div
          className="pointer-events-none absolute inset-x-0 border-t border-ink/25"
          style={{ top: `${zeroFromTopPct}%` }}
        />
        <div
          className="grid h-full gap-1"
          style={{
            gridTemplateColumns: `repeat(${slice.length}, minmax(0, 1fr))`,
          }}
        >
          {slice.map((row, index) => {
            const val = values[index]
            if (val === null || val === undefined || val === 0) {
              return <div key={row.financialYear} className="relative h-full" />
            }
            const isLoss = val < 0
            const isLikely = row.accounts?.isLikelyAdjusted ?? false
            const heightPct = (Math.abs(val) / totalSpan) * 100
            const style: CSSProperties = isLoss
              ? {
                  top: `${zeroFromTopPct}%`,
                  height: `${heightPct}%`,
                  minHeight: '2px',
                  ...(isLikely ? HATCH_STYLE.loss : {}),
                }
              : {
                  bottom: `${zeroFromBottomPct}%`,
                  height: `${heightPct}%`,
                  minHeight: '2px',
                  ...(isLikely ? HATCH_STYLE.profit : {}),
                }
            const fillClass = isLoss
              ? isLikely
                ? 'border border-loss'
                : 'bg-loss'
              : isLikely
                ? 'border border-profit'
                : 'bg-profit'
            return (
              <div key={row.financialYear} className="relative h-full">
                <div
                  className={`absolute inset-x-0 ${
                    isLoss ? 'rounded-b-[1px]' : 'rounded-t-[1px]'
                  } ${fillClass}`}
                  style={style}
                />
              </div>
            )
          })}
        </div>
      </div>
      <TrendLabels years={slice} />
    </figure>
  )
}
