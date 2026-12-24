import type { FinancialChartsModel } from '../domain/index.ts'
import { DesktopProfitPlot } from './DesktopProfitPlot.tsx'
import { DesktopRevenuePlot } from './DesktopRevenuePlot.tsx'

type DesktopChartsProps = {
  model: FinancialChartsModel
  onSelectFiling?: (filingId: string) => void
}

export function DesktopCharts({ model, onSelectFiling }: DesktopChartsProps) {
  const columnTemplate = `4.5rem repeat(${model.years.length}, minmax(5.75rem, 1fr))`

  return (
    <div className="hidden sm:block">
      <section
        aria-label="Revenue and profit charts"
        className="overflow-x-auto pb-2"
      >
        <div className="min-w-full">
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
            <div className="pr-2 text-[12px] font-medium text-muted">FY</div>
            {model.years.map((col) => (
              <div
                key={col.financialYear}
                className="px-1 text-center text-[13px] font-medium text-ink"
              >
                <div className="tabular-nums">{col.financialYear}</div>
                {col.isRevised ? (
                  <div className="mt-0.5 text-[11px] font-medium text-muted">
                    Revised
                  </div>
                ) : null}
                {col.status === 'no_accounts' ? (
                  <div className="mt-0.5 text-[11px] text-muted">
                    No accounts
                  </div>
                ) : null}
                {col.status === 'unreadable_figures' ? (
                  <div className="mt-0.5 text-[11px] text-warning-ink">
                    Check figures
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
