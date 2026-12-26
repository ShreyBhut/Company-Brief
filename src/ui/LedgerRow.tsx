import { ChevronRight, FileSpreadsheet, History, Users } from 'lucide-react'
import { useState } from 'react'
import type { ChartYearColumn, Finding, YearStoryRow } from '../domain/index.ts'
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
  chartColumn?: ChartYearColumn
  findings: Finding[]
  onSelectFiling: (filingId: string, filingIndex?: number) => void
  onJumpToFinding: (findingId: string) => void
}

function getCardClasses(
  row: YearStoryRow,
  hasMissingAccountsFinding: boolean,
): { card: string; headerOpen: string; headerClosed: string } {
  const { accounts } = row
  if (accounts === null) {
    return hasMissingAccountsFinding
      ? {
          card: 'border-dashed border-warning/50 bg-warning-bg/35',
          headerOpen:
            'border-b border-dashed border-warning/30 bg-warning-bg/45',
          headerClosed: 'bg-warning-bg/45',
        }
      : {
          card: 'border-dashed border-line bg-wash/40',
          headerOpen: 'border-b border-dashed border-line bg-wash/60',
          headerClosed: 'bg-wash/60',
        }
  }
  if (accounts.status === 'unreadable_figures' || accounts.isLikelyAdjusted) {
    return {
      card: 'border-line border-l-[3px] border-l-warning bg-surface',
      headerOpen: 'border-b border-warning/25 bg-warning-bg/45',
      headerClosed: 'bg-warning-bg/45',
    }
  }
  const isLoss = (accounts.profitRupees ?? 0) < 0
  return {
    card: isLoss
      ? 'border-line border-l-[3px] border-l-loss bg-surface'
      : 'border-line border-l-[3px] border-l-profit bg-surface',
    headerOpen: 'border-b border-line bg-wash/65',
    headerClosed: 'bg-wash/65',
  }
}

export function LedgerRow({
  row,
  chartColumn,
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
  const [isOpen, setIsOpen] = useState(true)
  const bodyId = `year-body-${row.financialYear}`
  const { card, headerOpen, headerClosed } = getCardClasses(
    row,
    Boolean(missingAccountsFinding),
  )
  const isLoss = (accounts?.profitRupees ?? 0) < 0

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

      <div className={`overflow-hidden rounded-[6px] border ${card}`}>
        <div
          className={`relative flex min-h-12 cursor-pointer flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-3.5 py-1.5 sm:px-4 ${isOpen ? headerOpen : headerClosed}`}
        >
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={bodyId}
              onClick={() => setIsOpen((prev) => !prev)}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[4px] pr-1 text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-9"
            >
              <ChevronRight
                aria-hidden="true"
                className={`h-4 w-4 shrink-0 text-muted transition-transform ${isOpen ? 'rotate-90' : ''}`}
              />
              <span className="tabular-nums font-serif text-[20px] leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[21px]">
                FY {row.financialYear}
              </span>
            </button>
            <YearMarkers
              row={row}
              findings={findings}
              onJumpToFinding={onJumpToFinding}
            />
          </div>

          {accounts?.status === 'valid' && accounts.marginDisplay ? (
            <span
              className={`pointer-events-none tabular-nums inline-flex items-center rounded-[4px] border px-2 py-0.5 text-[13px] leading-tight font-semibold whitespace-nowrap ${
                isLoss
                  ? 'border-loss/20 bg-[#fdf2f1] text-loss'
                  : 'border-profit/20 bg-[#edf7f2] text-profit'
              }`}
            >
              {accounts.marginDisplay} margin
            </span>
          ) : null}
        </div>

        {isOpen ? (
          <div
            id={bodyId}
            className="grid grid-cols-1 gap-3.5 p-3.5 sm:p-4 md:grid-cols-[minmax(0,1fr)_22.5rem] md:items-center md:gap-x-6"
          >
            <div className="min-w-0">
              {hasAnyItem ? (
                <ul className="space-y-1">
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
                        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-[6px] px-2 text-[14px] font-medium text-accent marker:hidden hover:bg-wash hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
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
                          <ul className="mt-1.5 space-y-1 border-l-2 border-line pl-2.5">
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
                        tone={accounts.isRevised ? 'accent' : 'neutral'}
                        label={
                          accounts.isRevised
                            ? 'Revised accounts filed'
                            : 'Accounts filed'
                        }
                        meta={accounts.filedDisplay}
                        onClick={() =>
                          onSelectFiling(
                            accounts.filingId,
                            accounts.filingIndex,
                          )
                        }
                      />
                    </li>
                  ) : null}

                  {accounts?.supersededFilings.map((sup) => (
                    <li key={`${sup.filingId}-${sup.filingIndex}`}>
                      <EventRowButton
                        icon={History}
                        tone="muted"
                        label="Earlier accounts (replaced)"
                        meta={
                          accounts.revisionSummary
                            ? `Filed ${sup.filedDisplay} · Change: ${accounts.revisionSummary}`
                            : `Filed ${sup.filedDisplay}`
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
                        tone="neutral"
                        label={`Annual return · ${shareholders.count} ${shareholders.count === 1 ? 'shareholder' : 'shareholders'}`}
                        meta={`Filed ${shareholders.filedDisplay}`}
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
                <p className="px-2 py-2 text-[15px] text-muted">
                  No filings in this file for this year.
                </p>
              )}
            </div>

            <div className="border-t border-line/70 pt-3.5 md:border-t-0 md:border-l md:border-line/70 md:pt-0 md:pl-5">
              <LedgerFigures
                row={row}
                chartColumn={chartColumn}
                missingAccountsFinding={missingAccountsFinding}
                onJumpToFinding={onJumpToFinding}
              />
            </div>
          </div>
        ) : null}
      </div>
    </li>
  )
}
