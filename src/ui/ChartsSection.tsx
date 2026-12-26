import { Table2, BarChart3 } from 'lucide-react'
import { useState } from 'react'
import {
  buildChartModel,
  type CompanyStory,
  type StoryView,
} from '../domain/index.ts'
import { ChartsTable } from './ChartsTable.tsx'
import { HATCH_STYLE } from './chartStyles.ts'
import { DesktopCharts } from './DesktopCharts.tsx'
import { MobileCharts } from './MobileCharts.tsx'
import { ViewSwitch } from './ViewSwitch.tsx'

function ChartsLegend({ showLikely }: { showLikely: boolean }) {
  return (
    <div
      aria-label="Chart legend"
      className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted"
    >
      {showLikely ? (
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-3.5 w-3.5 shrink-0 rounded-[2px] border border-navy"
            style={HATCH_STYLE.revenue}
          />
          <span>Likely figure</span>
        </span>
      ) : null}
      <span className="inline-flex items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-block h-3.5 w-3.5 shrink-0 rounded-[2px] bg-profit"
        />
        <span>Profit</span>
      </span>
      <span className="inline-flex items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-block h-3.5 w-3.5 shrink-0 rounded-[2px] bg-loss"
        />
        <span>Loss</span>
      </span>
      <span>Select a bar to see the filing.</span>
    </div>
  )
}

type ChartsSectionProps = {
  story: CompanyStory
  view: StoryView
  onChangeView: (nextView: StoryView) => void
  onSelectFiling?: (filingId: string, filingIndex?: number) => void
  onJumpToFinding?: (findingId: string) => void
}

export function ChartsSection({
  story,
  view,
  onChangeView,
  onSelectFiling,
  onJumpToFinding,
}: ChartsSectionProps) {
  const [showTable, setShowTable] = useState(false)
  const model = buildChartModel(story.years, story.findings)

  return (
    <section
      id="charts"
      aria-label="Revenue and profit"
      className="mx-auto max-w-[1040px] scroll-mt-16 px-5 pb-8 sm:px-8 sm:pb-11"
    >
      <div className="border-t border-line pt-8 sm:pt-10">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
          <div className="sm:col-start-1 sm:row-start-1">
            <h2 className="font-serif text-[24px] leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[28px]">
              Revenue and profit
            </h2>
            {model.hasAccounts ? (
              <p className="mt-1 text-[14px] italic text-muted sm:text-[15px]">
                Revenue and profit charts use different rupee scales.
              </p>
            ) : null}
          </div>

          {model.hasAccounts ? (
            <>
              {model.flaggedUnitYears.length > 0 ? (
                <div className="sm:col-span-2 sm:col-start-1 sm:row-start-2">
                  <ViewSwitch
                    view={view}
                    onChange={onChangeView}
                    flaggedUnitYears={model.flaggedUnitYears}
                  />
                </div>
              ) : null}

              <div className="sm:col-start-2 sm:row-start-1 sm:justify-self-end">
                <button
                  type="button"
                  aria-pressed={showTable}
                  onClick={() => setShowTable((prev) => !prev)}
                  className="inline-flex min-h-11 w-fit shrink-0 cursor-pointer items-center gap-2 rounded-[6px] border border-line bg-surface px-3.5 text-[14px] font-medium text-ink transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {showTable ? (
                    <>
                      <BarChart3
                        className="h-4 w-4 text-muted"
                        aria-hidden="true"
                      />
                      <span>View as chart</span>
                    </>
                  ) : (
                    <>
                      <Table2
                        className="h-4 w-4 text-muted"
                        aria-hidden="true"
                      />
                      <span>View as table</span>
                    </>
                  )}
                </button>
              </div>
            </>
          ) : null}
        </div>

        {!model.hasAccounts ? (
          <p className="mt-5 text-[16px] text-muted">
            No accounts filings are on record yet to chart.
          </p>
        ) : (
          <div className="mt-6">
            {showTable ? (
              <ChartsTable
                model={model}
                view={view}
                onSelectFiling={onSelectFiling}
                onJumpToFinding={onJumpToFinding}
              />
            ) : (
              <>
                <ChartsLegend
                  showLikely={model.years.some((col) => col.isLikelyAdjusted)}
                />
                <DesktopCharts
                  model={model}
                  onSelectFiling={onSelectFiling}
                  onJumpToFinding={onJumpToFinding}
                />
                <MobileCharts
                  model={model}
                  onSelectFiling={onSelectFiling}
                  onJumpToFinding={onJumpToFinding}
                />
              </>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
