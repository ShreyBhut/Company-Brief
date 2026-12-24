import type { CompanyStory } from '../domain/index.ts'
import { LedgerRow } from './LedgerRow.tsx'

type LedgerSectionProps = {
  story: CompanyStory
  onSelectFiling: (filingId: string, filingIndex?: number) => void
  onJumpToFinding: (findingId: string) => void
}

export function LedgerSection({
  story,
  onSelectFiling,
  onJumpToFinding,
}: LedgerSectionProps) {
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
          <ol className="mt-6 divide-y divide-line border-y border-line">
            {story.years.map((row) => (
              <LedgerRow
                key={row.financialYear}
                row={row}
                findings={story.findings}
                onSelectFiling={onSelectFiling}
                onJumpToFinding={onJumpToFinding}
              />
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}
