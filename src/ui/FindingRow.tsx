import { AlertCircle, Check, ChevronRight, Search } from 'lucide-react'
import type { Finding, ParsedFiling } from '../domain/index.ts'
import { FindingFilingLinks } from './FindingFilingLinks.tsx'
import { FindingIcon } from './FindingIcon.tsx'
import { formatFindingYears } from './findingYears.ts'
import { HighlightFindingText } from './HighlightFindingText.tsx'
import { KeepUnitsTogether } from './KeepUnitsTogether.tsx'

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
    <div className="space-y-3">
      <dl className="space-y-2.5 text-[15px] leading-relaxed [overflow-wrap:anywhere]">
        <div className="grid grid-cols-1 gap-1 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:items-start sm:gap-3">
          <dt className="inline-flex items-center gap-1.5 pt-0.5 text-[14px] font-semibold text-ink">
            <Search
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 text-muted"
            />
            <span>What we found</span>
          </dt>
          <dd className="text-muted">
            <HighlightFindingText
              text={finding.found}
              filingIds={finding.filingIds}
            />
          </dd>
        </div>

        <div className="grid grid-cols-1 gap-1 border-t border-line/70 pt-2.5 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:items-start sm:gap-3">
          <dt className="inline-flex items-center gap-1.5 pt-0.5 text-[14px] font-semibold text-ink">
            <Check
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 text-profit"
            />
            <span>What we did</span>
          </dt>
          <dd className="text-muted">
            <HighlightFindingText
              text={finding.did}
              filingIds={finding.filingIds}
            />
          </dd>
        </div>

        {finding.verify ? (
          <div className="grid grid-cols-1 gap-1 rounded-[6px] border border-warning/25 bg-warning-bg px-3 py-2.5 sm:grid-cols-[8.75rem_minmax(0,1fr)] sm:items-start sm:gap-3">
            <dt className="inline-flex items-center gap-1.5 pt-0.5 text-[14px] font-semibold text-warning-ink">
              <AlertCircle
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-warning"
              />
              <span>What to confirm</span>
            </dt>
            <dd className="text-warning-ink">
              <HighlightFindingText
                text={finding.verify}
                filingIds={finding.filingIds}
                tone="warning"
              />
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
    </div>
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
  const yearLabel = formatFindingYears(finding.financialYears)
  const yearInTitle = yearLabel !== null && finding.title.includes(yearLabel)

  return (
    <details
      id={finding.id}
      tabIndex={-1}
      open={isOpen}
      onToggle={(event) => onToggle(event.currentTarget.open)}
      className="group scroll-mt-16 overflow-hidden rounded-[6px] border border-line bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors marker:hidden group-open:border-b group-open:border-line group-open:bg-wash/60 hover:bg-wash/50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:px-4">
        <span className="flex min-w-0 flex-1 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-wash text-navy"
          >
            <FindingIcon kind={finding.kind} className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] leading-snug font-semibold text-ink [overflow-wrap:anywhere] sm:text-[16px]">
              <KeepUnitsTogether text={finding.title} />
            </span>
          </span>
          {yearLabel && !yearInTitle ? (
            <span className="hidden shrink-0 rounded-[4px] border border-line bg-surface px-2 py-0.5 text-[13px] font-medium whitespace-nowrap text-muted tabular-nums sm:inline-flex">
              {yearLabel}
            </span>
          ) : null}
        </span>
        <ChevronRight
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-90"
        />
      </summary>
      <div className="p-3.5 sm:p-4">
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
