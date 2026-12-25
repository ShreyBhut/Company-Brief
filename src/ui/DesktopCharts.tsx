import { useEffect, useRef } from 'react'
import type { ChartYearColumn, FinancialChartsModel } from '../domain/index.ts'
import { DesktopProfitPlot } from './DesktopProfitPlot.tsx'
import { DesktopRevenuePlot } from './DesktopRevenuePlot.tsx'

type DesktopChartsProps = {
  model: FinancialChartsModel
  onSelectFiling?: (filingId: string, filingIndex?: number) => void
  onJumpToFinding?: (findingId: string) => void
}

function FindingMarkerLink({
  findingId,
  label,
  tone = 'muted',
  onJumpToFinding,
}: {
  findingId: string
  label: string
  tone?: 'muted' | 'warning'
  onJumpToFinding?: (findingId: string) => void
}) {
  const colorClass =
    tone === 'warning'
      ? 'text-warning-ink decoration-warning/50 hover:decoration-warning'
      : 'text-accent decoration-accent/45 hover:decoration-accent'

  return (
    <a
      href={`#${findingId}`}
      onClick={(event) => {
        if (onJumpToFinding) {
          event.preventDefault()
          onJumpToFinding(findingId)
        }
      }}
      className={`mt-0.5 inline-flex min-h-6 items-center text-[13px] font-medium underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${colorClass}`}
    >
      {label}
    </a>
  )
}

function DesktopYearFooter({
  col,
  onJumpToFinding,
}: {
  col: ChartYearColumn
  onJumpToFinding?: (findingId: string) => void
}) {
  const { findingMarkers } = col
  return (
    <div className="px-1 text-center text-[13px] font-medium text-ink">
      <div className="tabular-nums">{col.financialYear}</div>
      {col.isRevised ? (
        findingMarkers.revisedId ? (
          <div>
            <FindingMarkerLink
              findingId={findingMarkers.revisedId}
              label="Revised"
              onJumpToFinding={onJumpToFinding}
            />
          </div>
        ) : (
          <div className="mt-0.5 text-[13px] font-medium text-muted">
            Revised
          </div>
        )
      ) : null}

      {col.status === 'no_accounts' ? (
        findingMarkers.missingAccountsId ? (
          <div>
            <FindingMarkerLink
              findingId={findingMarkers.missingAccountsId}
              label="No accounts"
              tone="warning"
              onJumpToFinding={onJumpToFinding}
            />
          </div>
        ) : (
          <div className="mt-0.5 text-[13px] text-muted">No accounts</div>
        )
      ) : null}

      {col.status === 'unreadable_figures' ? (
        findingMarkers.unreadableId ? (
          <div>
            <FindingMarkerLink
              findingId={findingMarkers.unreadableId}
              label="Check figures"
              tone="warning"
              onJumpToFinding={onJumpToFinding}
            />
          </div>
        ) : (
          <div className="mt-0.5 text-[13px] text-warning-ink">
            Check figures
          </div>
        )
      ) : null}

      {findingMarkers.unitMistakeId ? (
        <div>
          <FindingMarkerLink
            findingId={findingMarkers.unitMistakeId}
            label={col.isLikelyAdjusted ? 'Likely unit' : 'Check unit'}
            tone="warning"
            onJumpToFinding={onJumpToFinding}
          />
        </div>
      ) : null}
    </div>
  )
}

export function DesktopCharts({
  model,
  onSelectFiling,
  onJumpToFinding,
}: DesktopChartsProps) {
  const scrollRef = useRef<HTMLElement>(null)
  const columnTemplate = `4.75rem repeat(${model.years.length}, minmax(6rem, 1fr))`
  const yearsKey = `${model.years[0]?.financialYear ?? ''}-${model.years[model.years.length - 1]?.financialYear ?? ''}-${model.years.length}`

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    if (el.scrollWidth > el.clientWidth) {
      el.scrollLeft = el.scrollWidth
    }
  }, [yearsKey])

  return (
    <div className="hidden lg:block">
      <section
        ref={scrollRef}
        aria-label="Revenue and profit charts"
        className="overflow-x-auto pb-2"
      >
        <div className="w-max min-w-full">
          <DesktopRevenuePlot
            years={model.years}
            scale={model.revenueScale}
            onSelectFiling={onSelectFiling}
          />
          <DesktopProfitPlot
            years={model.years}
            scale={model.profitScale}
            onSelectFiling={onSelectFiling}
          />

          <div
            className="mt-1 grid border-t border-line pt-2"
            style={{ gridTemplateColumns: columnTemplate }}
          >
            <div className="pr-2 text-[13px] font-medium text-muted">FY</div>
            {model.years.map((col) => (
              <DesktopYearFooter
                key={col.financialYear}
                col={col}
                onJumpToFinding={onJumpToFinding}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
