import { ChevronRight } from 'lucide-react'
import type { Finding, TimelineEvent, YearStoryRow } from '../domain/index.ts'
import { LedgerFigures, YearMarkers } from './LedgerRowParts.tsx'

const COLLAPSED_EVENTS_THRESHOLD = 10
const VISIBLE_EVENTS_COUNT = 5

type LedgerRowProps = {
  row: YearStoryRow
  findings: Finding[]
  onSelectFiling: (filingId: string, filingIndex?: number) => void
  onJumpToFinding: (findingId: string) => void
}

function EventLine({
  event,
  onSelectFiling,
}: {
  event: TimelineEvent
  onSelectFiling: (filingId: string, filingIndex?: number) => void
}) {
  const single = event.items.length === 1 ? event.items[0] : undefined
  if (single) {
    return (
      <li>
        <button
          type="button"
          onClick={() => onSelectFiling(single.filingId, single.filingIndex)}
          className="inline-flex min-h-11 cursor-pointer items-center py-1 text-left text-[16px] leading-snug text-ink underline decoration-line underline-offset-4 [overflow-wrap:anywhere] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-[15px] lg:min-h-0 lg:py-0"
        >
          Filed {event.filedDisplay}: {single.label}
        </button>
      </li>
    )
  }

  return (
    <li className="text-[16px] leading-snug text-ink [overflow-wrap:anywhere] sm:text-[15px]">
      <span>Filed {event.filedDisplay} — Director change: </span>
      {event.items.map((item, index) => (
        <span key={`${item.filingId}-${item.filingIndex}`}>
          {index > 0 ? ', ' : ''}
          <button
            type="button"
            onClick={() => onSelectFiling(item.filingId, item.filingIndex)}
            className="inline-flex min-h-11 cursor-pointer items-center py-1 text-left font-medium text-ink underline decoration-line underline-offset-4 [overflow-wrap:anywhere] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-0 lg:py-0"
          >
            {item.label}
          </button>
        </span>
      ))}
    </li>
  )
}

export function LedgerRow({
  row,
  findings,
  onSelectFiling,
  onJumpToFinding,
}: LedgerRowProps) {
  const { accounts, shareholders, events } = row
  const missingAccountsFinding = findings.find(
    (f) =>
      f.kind === 'missing_accounts' &&
      f.financialYears.includes(row.financialYear),
  )
  const hasAnyItem =
    Boolean(accounts) || Boolean(shareholders) || events.length > 0
  const collapseEvents = events.length > COLLAPSED_EVENTS_THRESHOLD
  const visibleEvents = collapseEvents
    ? events.slice(0, VISIBLE_EVENTS_COUNT)
    : events
  const hiddenEvents = collapseEvents ? events.slice(VISIBLE_EVENTS_COUNT) : []

  return (
    <li
      id={`year-${row.financialYear}`}
      tabIndex={-1}
      className="scroll-mt-6 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:grid md:grid-cols-[9.5rem_1fr_17rem] md:items-start md:gap-x-8"
    >
      <div className="mb-2.5 md:mb-0">
        <div className="tabular-nums text-[16px] font-semibold text-ink">
          FY {row.financialYear}
        </div>
        <YearMarkers
          row={row}
          findings={findings}
          onJumpToFinding={onJumpToFinding}
        />
      </div>

      <div className="min-w-0">
        {hasAnyItem ? (
          <ul className="space-y-0.5 lg:space-y-2">
            {visibleEvents.map((event) => (
              <EventLine
                key={`${event.kind}-${event.filed}-${event.filingIds.join('-')}`}
                event={event}
                onSelectFiling={onSelectFiling}
              />
            ))}

            {hiddenEvents.length > 0 ? (
              <li>
                <details className="group">
                  <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-[14px] font-medium text-accent marker:hidden hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                    <span>
                      Show {hiddenEvents.length.toLocaleString('en-IN')} more
                      filings in FY {row.financialYear}
                    </span>
                    <ChevronRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90"
                    />
                  </summary>
                  <ul className="mt-2 space-y-2 border-l-2 border-line pl-3.5">
                    {hiddenEvents.map((event) => (
                      <EventLine
                        key={`${event.kind}-${event.filed}-${event.filingIds.join('-')}`}
                        event={event}
                        onSelectFiling={onSelectFiling}
                      />
                    ))}
                  </ul>
                </details>
              </li>
            ) : null}

            {accounts ? (
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onSelectFiling(accounts.filingId, accounts.filingIndex)
                  }
                  className="inline-flex min-h-11 cursor-pointer items-center py-1 text-left text-[16px] leading-snug text-ink underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-[15px] lg:min-h-0 lg:py-0"
                >
                  {accounts.isRevised ? 'Revised accounts' : 'Accounts'} filed{' '}
                  {accounts.filedDisplay}
                </button>
              </li>
            ) : null}

            {accounts?.supersededFilings.map((sup) => (
              <li key={`${sup.filingId}-${sup.filingIndex}`}>
                <button
                  type="button"
                  onClick={() => onSelectFiling(sup.filingId, sup.filingIndex)}
                  className="inline-flex min-h-11 cursor-pointer items-center py-1 text-left text-[15px] leading-snug text-muted underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-[14px] lg:min-h-0 lg:py-0"
                >
                  Earlier accounts filed {sup.filedDisplay} (replaced)
                </button>
                {accounts.revisionSummary ? (
                  <div className="mt-0.5 text-[13px] text-muted">
                    Change: {accounts.revisionSummary}
                  </div>
                ) : null}
              </li>
            ))}

            {shareholders ? (
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onSelectFiling(
                      shareholders.filingId,
                      shareholders.filingIndex,
                    )
                  }
                  className="inline-flex min-h-11 cursor-pointer items-center py-1 text-left text-[16px] leading-snug text-ink underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-[15px] lg:min-h-0 lg:py-0"
                >
                  Annual return filed {shareholders.filedDisplay}:{' '}
                  {shareholders.count}{' '}
                  {shareholders.count === 1 ? 'shareholder' : 'shareholders'}
                </button>
              </li>
            ) : null}
          </ul>
        ) : (
          <p className="text-[16px] text-muted sm:text-[15px]">
            No filings in this file for this year.
          </p>
        )}
      </div>

      <div className="mt-3.5 border-t border-line/60 pt-3 md:mt-0 md:border-t-0 md:pt-0">
        <LedgerFigures
          row={row}
          missingAccountsFinding={missingAccountsFinding}
          onJumpToFinding={onJumpToFinding}
        />
      </div>
    </li>
  )
}
