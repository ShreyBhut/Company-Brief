import { ChevronRight } from 'lucide-react'
import type { CompanyStory } from '../domain/index.ts'
import { LedgerRow } from './LedgerRow.tsx'

export const COLLAPSED_YEARS_THRESHOLD = 12
export const RECENT_VISIBLE_YEARS = 10

type LedgerSectionProps = {
  story: CompanyStory
  showAllYears: boolean
  onToggleAllYears: (nextOpen: boolean) => void
  onSelectFiling: (filingId: string, filingIndex?: number) => void
  onJumpToFinding: (findingId: string) => void
}

export function LedgerSection({
  story,
  showAllYears,
  onToggleAllYears,
  onSelectFiling,
  onJumpToFinding,
}: LedgerSectionProps) {
  const shouldCollapseEarlier = story.years.length > COLLAPSED_YEARS_THRESHOLD
  const splitIndex = shouldCollapseEarlier
    ? story.years.length - RECENT_VISIBLE_YEARS
    : 0
  const earlierYears = shouldCollapseEarlier
    ? story.years.slice(0, splitIndex)
    : []
  const recentYears = shouldCollapseEarlier
    ? story.years.slice(splitIndex)
    : story.years
  const firstEarlier = earlierYears[0]?.financialYear
  const lastEarlier = earlierYears[earlierYears.length - 1]?.financialYear

  return (
    <section
      aria-label="Year by year"
      className="mx-auto max-w-[1040px] px-5 pb-10 sm:px-8 sm:pb-14"
    >
      <div className="border-t border-line pt-8 sm:pt-10">
        <h2 className="font-serif text-[24px] leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[28px]">
          Year by year
        </h2>
        <p className="mt-1.5 max-w-3xl text-[15px] text-muted">
          Each financial year (FY) runs 1 April to 31 March. Dates show when
          forms were filed; profit margin is profit as a share of revenue.
        </p>

        {story.years.length === 0 ? (
          <p className="mt-5 border-t border-line pt-5 text-[16px] text-muted">
            No filings are on record yet.
          </p>
        ) : (
          <div className="mt-6">
            {earlierYears.length > 0 ? (
              <details
                id="earlier-years"
                open={showAllYears}
                onToggle={(event) => onToggleAllYears(event.currentTarget.open)}
                className="group border-t border-line"
              >
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-3 text-[15px] font-medium text-accent marker:hidden hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                  <span>
                    Show {earlierYears.length} earlier years (FY {firstEarlier}{' '}
                    to FY {lastEarlier})
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90"
                  />
                </summary>
                <ol className="divide-y divide-line border-t border-line">
                  {earlierYears.map((row) => (
                    <LedgerRow
                      key={row.financialYear}
                      row={row}
                      findings={story.findings}
                      onSelectFiling={onSelectFiling}
                      onJumpToFinding={onJumpToFinding}
                    />
                  ))}
                </ol>
              </details>
            ) : null}

            <ol className="divide-y divide-line border-y border-line">
              {recentYears.map((row) => (
                <LedgerRow
                  key={row.financialYear}
                  row={row}
                  findings={story.findings}
                  onSelectFiling={onSelectFiling}
                  onJumpToFinding={onJumpToFinding}
                />
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  )
}
