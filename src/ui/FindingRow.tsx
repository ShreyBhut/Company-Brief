import { ChevronRight } from 'lucide-react'
import {
  formatDisplayDate,
  type Finding,
  type ParsedFiling,
} from '../domain/index.ts'

function resolveFindingFilings(
  finding: Finding,
  allFilings: readonly ParsedFiling[],
): ParsedFiling[] {
  if (finding.filingIds.length === 0) return []
  const idSet = new Set(finding.filingIds)
  return allFilings.filter((f) => idSet.has(f.id))
}

function formatYearChipLabel(
  filing: ParsedFiling,
  allForFinding: readonly ParsedFiling[],
): string {
  const sameYearCount = allForFinding.filter(
    (other) => other.effectiveFinancialYear === filing.effectiveFinancialYear,
  ).length
  if (sameYearCount > 1) {
    return `FY ${filing.effectiveFinancialYear} (${formatDisplayDate(filing.filed)})`
  }
  return `FY ${filing.effectiveFinancialYear}`
}

function FindingFilingLinks({
  finding,
  allFilings,
  onSelectFiling,
}: {
  finding: Finding
  allFilings: readonly ParsedFiling[]
  onSelectFiling: (filingId: string, filingIndex?: number) => void
}) {
  const matched = resolveFindingFilings(finding, allFilings)

  if (matched.length === 0) {
    const emptyText =
      finding.financialYears.length === 1
        ? 'No filing in this file for this year.'
        : 'No filing in this file for these years.'
    return (
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-muted">
        <span>{emptyText}</span>
        {finding.financialYears.slice(0, 6).map((fy) => (
          <a
            key={fy}
            href={`#year-${fy}`}
            className="inline-flex min-h-11 items-center text-accent underline decoration-accent/45 underline-offset-4 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Jump to FY {fy}
          </a>
        ))}
      </div>
    )
  }

  if (matched.length >= 4) {
    return (
      <div className="mt-3">
        <span className="mr-2 text-[14px] font-medium text-muted">
          View filings by year:
        </span>
        <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
          {matched.map((filing) => (
            <button
              key={`${filing.id}-${filing.index}`}
              type="button"
              onClick={() => onSelectFiling(filing.id, filing.index)}
              className="inline-flex min-h-11 cursor-pointer items-center text-[14px] font-medium text-accent underline decoration-accent/45 underline-offset-4 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {formatYearChipLabel(filing, matched)}
            </button>
          ))}
        </span>
      </div>
    )
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
      {matched.map((filing) => {
        const label =
          matched.length === 1
            ? 'View filing'
            : `View ${filing.form} (filed ${formatDisplayDate(filing.filed)})`
        return (
          <button
            key={`${filing.id}-${filing.index}`}
            type="button"
            onClick={() => onSelectFiling(filing.id, filing.index)}
            className="inline-flex min-h-11 cursor-pointer items-center text-[14px] font-medium text-accent underline decoration-accent/45 underline-offset-4 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

export function FindingBody({
  finding,
  allFilings,
  onSelectFiling,
}: {
  finding: Finding
  allFilings: readonly ParsedFiling[]
  onSelectFiling: (filingId: string, filingIndex?: number) => void
}) {
  return (
    <>
      <dl className="mt-2.5 space-y-1.5 text-[16px] leading-relaxed sm:text-[15px]">
        <div>
          <dt className="inline font-medium text-ink">What we found: </dt>
          <dd className="inline text-muted">{finding.found}</dd>
        </div>
        <div>
          <dt className="inline font-medium text-ink">What we did: </dt>
          <dd className="inline text-muted">{finding.did}</dd>
        </div>
        {finding.verify ? (
          <div>
            <dt className="inline font-medium text-ink">What to confirm: </dt>
            <dd className="inline text-muted">{finding.verify}</dd>
          </div>
        ) : null}
      </dl>

      <FindingFilingLinks
        finding={finding}
        allFilings={allFilings}
        onSelectFiling={onSelectFiling}
      />
    </>
  )
}

export function CollapsibleFindingRow({
  finding,
  allFilings,
  isOpen,
  onToggle,
  onSelectFiling,
}: {
  finding: Finding
  allFilings: readonly ParsedFiling[]
  isOpen: boolean
  onToggle: (nextOpen: boolean) => void
  onSelectFiling: (filingId: string, filingIndex?: number) => void
}) {
  return (
    <details
      id={finding.id}
      tabIndex={-1}
      open={isOpen}
      onToggle={(event) => onToggle(event.currentTarget.open)}
      className="group scroll-mt-6 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 text-[16px] font-medium text-ink marker:hidden hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
        <span>{finding.title}</span>
        <ChevronRight
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-90"
        />
      </summary>
      <div className="pb-4 pl-0.5">
        <FindingBody
          finding={finding}
          allFilings={allFilings}
          onSelectFiling={onSelectFiling}
        />
      </div>
    </details>
  )
}
