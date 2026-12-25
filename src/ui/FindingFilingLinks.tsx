import { ArrowUpRight, ChevronRight, FileText } from 'lucide-react'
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

const COLLAPSED_LINKS_THRESHOLD = 12
const VISIBLE_LINKS_COUNT = 10
const ACTION_PILL_CLASS =
  'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[6px] border border-accent/25 bg-[#eef2fb]/75 px-3 py-1.5 text-[14px] font-medium text-accent transition-colors hover:border-accent/60 hover:bg-[#eef2fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-9'

export function FindingFilingLinks({
  finding,
  allFilings,
  onSelectFiling,
  onJumpToYear,
}: {
  finding: Finding
  allFilings: readonly ParsedFiling[]
  onSelectFiling: (filingId: string, filingIndex?: number) => void
  onJumpToYear?: (fy: string) => void
}) {
  const matched = resolveFindingFilings(finding, allFilings)

  if (matched.length === 0) {
    const emptyText =
      finding.financialYears.length === 1
        ? 'No filing in this file for this year.'
        : 'No filing in this file for these years.'
    return (
      <div className="mt-1 flex flex-wrap items-center gap-2 pt-1 text-[14px] text-muted">
        <span className="mr-1">{emptyText}</span>
        {finding.financialYears.slice(0, 6).map((fy) => (
          <a
            key={fy}
            href={`#year-${fy}`}
            onClick={(event) => {
              if (onJumpToYear) {
                event.preventDefault()
                onJumpToYear(fy)
              }
            }}
            className={ACTION_PILL_CLASS}
          >
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Jump to FY {fy}</span>
          </a>
        ))}
      </div>
    )
  }

  if (matched.length >= 4) {
    const shouldCollapse = matched.length > COLLAPSED_LINKS_THRESHOLD
    const visible = shouldCollapse
      ? matched.slice(0, VISIBLE_LINKS_COUNT)
      : matched
    const hidden = shouldCollapse ? matched.slice(VISIBLE_LINKS_COUNT) : []

    return (
      <div className="mt-1 pt-1">
        <div className="mb-2 text-[13px] font-medium text-muted">
          View filings by year:
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {visible.map((filing) => (
            <button
              key={`${filing.id}-${filing.index}`}
              type="button"
              onClick={() => onSelectFiling(filing.id, filing.index)}
              className={ACTION_PILL_CLASS}
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{formatYearChipLabel(filing, matched)}</span>
            </button>
          ))}
        </div>
        {hidden.length > 0 ? (
          <details className="group mt-2">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-[6px] px-2 text-[14px] font-medium text-accent marker:hidden hover:bg-wash hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-9">
              <span>
                Show {hidden.length.toLocaleString('en-IN')} more filings
              </span>
              <ChevronRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90"
              />
            </summary>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {hidden.map((filing) => (
                <button
                  key={`${filing.id}-${filing.index}`}
                  type="button"
                  onClick={() => onSelectFiling(filing.id, filing.index)}
                  className={ACTION_PILL_CLASS}
                >
                  <FileText
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{formatYearChipLabel(filing, matched)}</span>
                </button>
              ))}
            </div>
          </details>
        ) : null}
      </div>
    )
  }

  return (
    <div className="mt-1 flex flex-wrap items-center gap-2 pt-1">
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
            className={ACTION_PILL_CLASS}
          >
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </button>
        )
      })}
    </div>
  )
}
