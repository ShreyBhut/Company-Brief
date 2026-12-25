import { ChevronRight } from 'lucide-react'
import {
  formatDisplayDate,
  type Finding,
  type ParsedFiling,
} from '../domain/index.ts'
import { KeepUnitsTogether } from './KeepUnitsTogether.tsx'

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

function FindingFilingLinks({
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
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-muted">
        <span>{emptyText}</span>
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
            className="inline-flex min-h-11 items-center text-accent underline decoration-accent/45 underline-offset-4 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Jump to FY {fy}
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
      <div className="mt-3">
        <span className="mr-2 text-[14px] font-medium text-muted">
          View filings by year:
        </span>
        <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
          {visible.map((filing) => (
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
        {hidden.length > 0 ? (
          <details className="group mt-1">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-[14px] font-medium text-accent marker:hidden hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
              <span>
                Show {hidden.length.toLocaleString('en-IN')} more filings
              </span>
              <ChevronRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90"
              />
            </summary>
            <span className="mt-1 inline-flex flex-wrap items-center gap-x-3 gap-y-1">
              {hidden.map((filing) => (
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
          </details>
        ) : null}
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
  onJumpToYear,
}: {
  finding: Finding
  allFilings: readonly ParsedFiling[]
  onSelectFiling: (filingId: string, filingIndex?: number) => void
  onJumpToYear?: (fy: string) => void
}) {
  return (
    <>
      <dl className="mt-2.5 space-y-1.5 text-[16px] leading-relaxed [overflow-wrap:anywhere] sm:text-[15px]">
        <div>
          <dt className="inline font-medium text-ink">What we found: </dt>
          <dd className="inline text-muted">
            <KeepUnitsTogether text={finding.found} />
          </dd>
        </div>
        <div>
          <dt className="inline font-medium text-ink">What we did: </dt>
          <dd className="inline text-muted">
            <KeepUnitsTogether text={finding.did} />
          </dd>
        </div>
        {finding.verify ? (
          <div>
            <dt className="inline font-medium text-ink">What to confirm: </dt>
            <dd className="inline text-muted">
              <KeepUnitsTogether text={finding.verify} />
            </dd>
          </div>
        ) : null}
      </dl>

      <FindingFilingLinks
        finding={finding}
        allFilings={allFilings}
        onSelectFiling={onSelectFiling}
        onJumpToYear={onJumpToYear}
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
  onJumpToYear,
}: {
  finding: Finding
  allFilings: readonly ParsedFiling[]
  isOpen: boolean
  onToggle: (nextOpen: boolean) => void
  onSelectFiling: (filingId: string, filingIndex?: number) => void
  onJumpToYear?: (fy: string) => void
}) {
  return (
    <details
      id={finding.id}
      tabIndex={-1}
      open={isOpen}
      onToggle={(event) => onToggle(event.currentTarget.open)}
      className="group scroll-mt-16 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 text-[16px] font-medium text-ink marker:hidden hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
        <span className="[overflow-wrap:anywhere]">
          <KeepUnitsTogether text={finding.title} />
        </span>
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
          onJumpToYear={onJumpToYear}
        />
      </div>
    </details>
  )
}
