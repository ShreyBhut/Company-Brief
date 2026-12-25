import type { CompanyStory } from '../domain/index.ts'
import { CollapsibleFindingRow, FindingBody } from './FindingRow.tsx'
import { KeepUnitsTogether } from './KeepUnitsTogether.tsx'

type FindingsSectionProps = {
  story: CompanyStory
  openFindingIds: ReadonlySet<string>
  onToggleFinding: (findingId: string, isOpen: boolean) => void
  onSelectFiling: (filingId: string, filingIndex?: number) => void
  onJumpToYear?: (fy: string) => void
}

export function FindingsSection({
  story,
  openFindingIds,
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
      <div className="pt-2 sm:pt-4">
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
          <div className="mt-8 space-y-10">
            {check.length > 0 ? (
              <div>
                <h3 className="text-[17px] font-semibold text-warning">
                  Please check ({check.length})
                </h3>
                <ol className="mt-3 divide-y divide-line border-y border-line">
                  {check.map((finding) => (
                    <li
                      key={finding.id}
                      id={finding.id}
                      tabIndex={-1}
                      className="scroll-mt-16 border-l-[3px] border-warning py-4 pl-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <h4 className="text-[16px] font-semibold text-ink [overflow-wrap:anywhere] sm:text-[17px]">
                        <KeepUnitsTogether text={finding.title} />
                      </h4>
                      <FindingBody
                        finding={finding}
                        allFilings={story.filings}
                        onSelectFiling={onSelectFiling}
                        onJumpToYear={onJumpToYear}
                      />
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}

            {handled.length > 0 ? (
              <div>
                <h3 className="text-[17px] font-semibold text-ink">
                  Handled for you ({handled.length})
                </h3>
                <div className="mt-3 divide-y divide-line border-y border-line">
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
                <div className="mt-3 divide-y divide-line border-y border-line">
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
