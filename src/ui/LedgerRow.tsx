import { ChevronRight, FileSpreadsheet, History, Users } from 'lucide-react'
import { useState } from 'react'
import type { Finding, YearStoryRow } from '../domain/index.ts'
import { LedgerFigures, YearMarkers } from './LedgerRowParts.tsx'
import {
  EventRowButton,
  TimelineEventLine,
  TimelineNode,
} from './LedgerTimelineEvent.tsx'

const COLLAPSED_EVENTS_THRESHOLD = 10
const VISIBLE_EVENTS_COUNT = 5

type LedgerRowProps = {
  row: YearStoryRow
  findings: Finding[]
  onSelectFiling: (filingId: string, filingIndex?: number) => void
  onJumpToFinding: (findingId: string) => void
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
  const [hiddenOpen, setHiddenOpen] = useState(false)
  const isMissingYear = accounts === null

  return (
    <li
      id={`year-${row.financialYear}`}
      tabIndex={-1}
      className="relative scroll-mt-16 pl-7 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:pl-9"
    >
      <TimelineNode
        row={row}
        hasMissingAccountsFinding={Boolean(missingAccountsFinding)}
      />

      <div
        className={`rounded-[6px] border px-3.5 py-3 sm:px-4 sm:py-3.5 ${
          isMissingYear
            ? missingAccountsFinding
              ? 'border-dashed border-warning/50 bg-warning-bg/35'
              : 'border-dashed border-line bg-wash/40'
            : 'border-line bg-surface'
        }`}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pb-2.5">
          <div className="tabular-nums text-[16px] font-semibold text-ink sm:text-[17px]">
            FY {row.financialYear}
          </div>
          <YearMarkers
            row={row}
            findings={findings}
            onJumpToFinding={onJumpToFinding}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_21rem] md:items-start md:gap-x-6">
          <div className="min-w-0">
            {hasAnyItem ? (
              <ul className="space-y-0.5">
                {visibleEvents.map((event) => (
                  <TimelineEventLine
                    key={`${event.kind}-${event.filed}-${event.filingIds.join('-')}`}
                    event={event}
                    onSelectFiling={onSelectFiling}
                  />
                ))}

                {hiddenEvents.length > 0 ? (
                  <li>
                    <details
                      className="group"
                      open={hiddenOpen}
                      onToggle={(event) =>
                        setHiddenOpen(event.currentTarget.open)
                      }
                    >
                      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-[6px] px-2.5 text-[14px] font-medium text-accent marker:hidden hover:bg-wash hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                        <span>
                          Show {hiddenEvents.length.toLocaleString('en-IN')}{' '}
                          more filings in FY {row.financialYear}
                        </span>
                        <ChevronRight
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90"
                        />
                      </summary>
                      {hiddenOpen ? (
                        <ul className="mt-1.5 space-y-0.5 border-l-2 border-line pl-2.5">
                          {hiddenEvents.map((event) => (
                            <TimelineEventLine
                              key={`${event.kind}-${event.filed}-${event.filingIds.join('-')}`}
                              event={event}
                              onSelectFiling={onSelectFiling}
                            />
                          ))}
                        </ul>
                      ) : null}
                    </details>
                  </li>
                ) : null}

                {accounts ? (
                  <li>
                    <EventRowButton
                      icon={FileSpreadsheet}
                      label={`${accounts.isRevised ? 'Revised accounts' : 'Accounts'} filed ${accounts.filedDisplay}`}
                      onClick={() =>
                        onSelectFiling(accounts.filingId, accounts.filingIndex)
                      }
                    />
                  </li>
                ) : null}

                {accounts?.supersededFilings.map((sup) => (
                  <li key={`${sup.filingId}-${sup.filingIndex}`}>
                    <EventRowButton
                      icon={History}
                      label={`Earlier accounts filed ${sup.filedDisplay} (replaced)`}
                      note={
                        accounts.revisionSummary
                          ? `Change: ${accounts.revisionSummary}`
                          : undefined
                      }
                      muted
                      onClick={() =>
                        onSelectFiling(sup.filingId, sup.filingIndex)
                      }
                    />
                  </li>
                ))}

                {shareholders ? (
                  <li>
                    <EventRowButton
                      icon={Users}
                      label={`Annual return filed ${shareholders.filedDisplay}: ${shareholders.count} ${shareholders.count === 1 ? 'shareholder' : 'shareholders'}`}
                      onClick={() =>
                        onSelectFiling(
                          shareholders.filingId,
                          shareholders.filingIndex,
                        )
                      }
                    />
                  </li>
                ) : null}
              </ul>
            ) : (
              <p className="px-2.5 py-2 text-[15px] text-muted">
                No filings in this file for this year.
              </p>
            )}
          </div>

          <div className="border-t border-line/70 pt-3 md:border-t-0 md:border-l md:border-line/70 md:pt-0 md:pl-5">
            <LedgerFigures
              row={row}
              missingAccountsFinding={missingAccountsFinding}
              onJumpToFinding={onJumpToFinding}
            />
          </div>
        </div>
      </div>
    </li>
  )
}
