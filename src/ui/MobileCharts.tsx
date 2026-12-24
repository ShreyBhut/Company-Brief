import type { FinancialChartsModel } from '../domain/index.ts'
import { MobileChartRow } from './MobileChartRow.tsx'

type MobileChartsProps = {
  model: FinancialChartsModel
  onSelectFiling?: (filingId: string, filingIndex?: number) => void
  onJumpToFinding?: (findingId: string) => void
}

export function MobileCharts({
  model,
  onSelectFiling,
  onJumpToFinding,
}: MobileChartsProps) {
  return (
    <div data-testid="mobile-charts" className="space-y-8 sm:hidden">
      <div>
        <h3 className="mb-2 border-b border-line pb-1.5 text-[16px] font-semibold text-ink">
          Revenue
        </h3>
        <div>
          {model.years.map((col) => (
            <MobileChartRow
              key={col.financialYear}
              col={col}
              metric="revenue"
              scale={model.revenueScale}
              onSelectFiling={onSelectFiling}
              onJumpToFinding={onJumpToFinding}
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
            <MobileChartRow
              key={col.financialYear}
              col={col}
              metric="profit"
              scale={model.profitScale}
              onSelectFiling={onSelectFiling}
              onJumpToFinding={onJumpToFinding}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
