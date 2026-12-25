import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import type {
  ChartScale,
  ChartYearColumn,
  FinancialChartsModel,
} from '../domain/index.ts'
import { MobileChartRow } from './MobileChartRow.tsx'

const COLLAPSED_CHART_YEARS_THRESHOLD = 12
const RECENT_CHART_YEARS = 10

type MobileChartsProps = {
  model: FinancialChartsModel
  onSelectFiling?: (filingId: string, filingIndex?: number) => void
  onJumpToFinding?: (findingId: string) => void
}

function MobileMetricList({
  title,
  years,
  metric,
  scale,
  showAllYears,
  onToggleAllYears,
  onSelectFiling,
  onJumpToFinding,
}: {
  title: string
  years: ChartYearColumn[]
  metric: 'revenue' | 'profit'
  scale: ChartScale
  showAllYears: boolean
  onToggleAllYears: (nextOpen: boolean) => void
  onSelectFiling?: (filingId: string, filingIndex?: number) => void
  onJumpToFinding?: (findingId: string) => void
}) {
  const shouldCollapse = years.length > COLLAPSED_CHART_YEARS_THRESHOLD
  const splitIndex = shouldCollapse ? years.length - RECENT_CHART_YEARS : 0
  const earlierYears = shouldCollapse ? years.slice(0, splitIndex) : []
  const recentYears = shouldCollapse ? years.slice(splitIndex) : years

  return (
    <div>
      <h3 className="mb-2 border-b border-line pb-1.5 text-[16px] font-semibold text-ink">
        {title}
      </h3>
      {earlierYears.length > 0 ? (
        <details
          open={showAllYears}
          onToggle={(event) => onToggleAllYears(event.currentTarget.open)}
          className="group border-b border-line/70"
        >
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 py-2 text-[14px] font-medium text-accent marker:hidden hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            <span>Show {earlierYears.length} earlier years</span>
            <ChevronRight
              aria-hidden="true"
              className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90"
            />
          </summary>
          <div>
            {earlierYears.map((col) => (
              <MobileChartRow
                key={col.financialYear}
                col={col}
                metric={metric}
                scale={scale}
                onSelectFiling={onSelectFiling}
                onJumpToFinding={onJumpToFinding}
              />
            ))}
          </div>
        </details>
      ) : null}
      <div>
        {recentYears.map((col) => (
          <MobileChartRow
            key={col.financialYear}
            col={col}
            metric={metric}
            scale={scale}
            onSelectFiling={onSelectFiling}
            onJumpToFinding={onJumpToFinding}
          />
        ))}
      </div>
    </div>
  )
}

export function MobileCharts({
  model,
  onSelectFiling,
  onJumpToFinding,
}: MobileChartsProps) {
  const [showAllYears, setShowAllYears] = useState(false)

  return (
    <div data-testid="mobile-charts" className="space-y-8 sm:hidden">
      <MobileMetricList
        title="Revenue"
        years={model.years}
        metric="revenue"
        scale={model.revenueScale}
        showAllYears={showAllYears}
        onToggleAllYears={setShowAllYears}
        onSelectFiling={onSelectFiling}
        onJumpToFinding={onJumpToFinding}
      />

      <MobileMetricList
        title="Profit and loss"
        years={model.years}
        metric="profit"
        scale={model.profitScale}
        showAllYears={showAllYears}
        onToggleAllYears={setShowAllYears}
        onSelectFiling={onSelectFiling}
        onJumpToFinding={onJumpToFinding}
      />
    </div>
  )
}
