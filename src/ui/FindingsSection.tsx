import { ChevronRight } from 'lucide-react'
import type { CompanyStory } from '../domain/index.ts'
import { CollapsibleFindingRow, FindingBody } from './FindingRow.tsx'
import { FindingIcon } from './FindingIcon.tsx'
import { formatFindingYears } from './findingYears.ts'
import { KeepUnitsTogether } from './KeepUnitsTogether.tsx'

type FindingsSectionProps = {
  story: CompanyStory
  openFindingIds: ReadonlySet<string>
  collapsedCheckIds: ReadonlySet<string>
  onToggleFinding: (findingId: string, isOpen: boolean) => void
  onSelectFiling: (filingId: string, filingIndex?: number) => void
  onJumpToYear?: (fy: string) => void
}

export function FindingsSection({
  story,
  openFindingIds,
  collapsedCheckIds,
  onToggleFinding,
  onSelectFiling,
  onJumpToYear,
}: FindingsSectionProps) {
  const { check, handled, context } = story.findingsByGroup

  return (
    <section
      id="findings"
      aria-label="What we found in the data"
      className="mx-auto max-w-[1040px] scroll-mt-16 px-5 pb-12 sm:px-8 sm:pb-16"
    >
      <div className="border-t border-line pt-8 sm:pt-10">
        <h2 className="font-serif text-[24px] leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[28px]">
          What we found in the data
        </h2>
        <p className="mt-1.5 text-[15px] text-muted">
          Every change made for clarity is shown beside the original filing.
        </p>

        {story.findings.length === 0 ? (
          <p className="mt-5 border-t border-line pt-5 text-[16px] text-muted">
            No issues or special notes were flagged in these filings.
          </p>
        ) : (
          <div className="mt-7 space-y-9">
            {check.length > 0 ? (
              <div>
                <h3 className="text-[17px] font-semibold text-warning">
                  Please check ({check.length})
                </h3>
                <ol className="mt-3 space-y-4">
                  {check.map((finding) => {
                    const yearLabel = formatFindingYears(finding.financialYears)
                    const yearInTitle =
                      yearLabel !== null && finding.title.includes(yearLabel)

                    return (
                      <li
                        key={finding.id}
                        id={finding.id}
                        tabIndex={-1}
                        className="scroll-mt-16 overflow-hidden rounded-[6px] border border-line border-l-[3px] border-l-warning bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        <details
                          open={!collapsedCheckIds.has(finding.id)}
                          onToggle={(event) =>
                            onToggleFinding(
                              finding.id,
                              event.currentTarget.open,
                            )
                          }
                          className="group"
                        >
                          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 bg-warning-bg/55 px-3.5 py-2.5 transition-colors marker:hidden group-open:border-b group-open:border-warning/20 hover:bg-warning-bg/75 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:px-4">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                aria-hidden="true"
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-warning/25 bg-surface text-warning"
                              >
                                <FindingIcon
                                  kind={finding.kind}
                                  className="h-4 w-4"
                                />
                              </span>
                              <h4 className="font-serif text-[18px] leading-snug font-semibold tracking-[-0.015em] text-ink [overflow-wrap:anywhere] sm:text-[20px]">
                                <KeepUnitsTogether text={finding.title} />
                              </h4>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              {yearLabel && !yearInTitle ? (
                                <span className="rounded-[4px] border border-warning/30 bg-surface px-2 py-0.5 text-[13px] font-semibold whitespace-nowrap text-warning-ink tabular-nums">
                                  {yearLabel}
                                </span>
                              ) : null}
                              <ChevronRight
                                aria-hidden="true"
                                className="h-4 w-4 shrink-0 text-warning transition-transform group-open:rotate-90"
                              />
                            </div>
                          </summary>

                          <div className="p-3.5 sm:p-4">
                            <FindingBody
                              finding={finding}
                              allFilings={story.filings}
                              onSelectFiling={onSelectFiling}
                              onJumpToYear={onJumpToYear}
                            />
                          </div>
                        </details>
                      </li>
                    )
                  })}
                </ol>
              </div>
            ) : null}

            {handled.length > 0 ? (
              <div>
                <h3 className="text-[17px] font-semibold text-ink">
                  Handled for you ({handled.length})
                </h3>
                <div className="mt-3 space-y-2.5">
                  {handled.map((finding) => (
                    <CollapsibleFindingRow
                      key={finding.id}
                      finding={finding}
                      allFilings={story.filings}
                      isOpen={openFindingIds.has(finding.id)}
                      onToggle={(isOpen) => onToggleFinding(finding.id, isOpen)}
                      onSelectFiling={onSelectFiling}
                      onJumpToYear={onJumpToYear}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {context.length > 0 ? (
              <div>
                <h3 className="text-[17px] font-semibold text-ink">
                  Good to know ({context.length})
                </h3>
                <div className="mt-3 space-y-2.5">
                  {context.map((finding) => (
                    <CollapsibleFindingRow
                      key={finding.id}
                      finding={finding}
                      allFilings={story.filings}
                      isOpen={openFindingIds.has(finding.id)}
                      onToggle={(isOpen) => onToggleFinding(finding.id, isOpen)}
                      onSelectFiling={onSelectFiling}
                      onJumpToYear={onJumpToYear}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  )
}
