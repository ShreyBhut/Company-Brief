import type { CompanyStory } from '../domain/index.ts'
import { CollapsibleFindingRow, FindingBody } from './FindingRow.tsx'

type FindingsSectionProps = {
  story: CompanyStory
  openFindingIds: ReadonlySet<string>
  onToggleFinding: (findingId: string, isOpen: boolean) => void
  onSelectFiling: (filingId: string, filingIndex?: number) => void
}

export function FindingsSection({
  story,
  openFindingIds,
  onToggleFinding,
  onSelectFiling,
}: FindingsSectionProps) {
  const { check, handled, context } = story.findingsByGroup

  return (
    <section
      aria-label="What we found in the data"
      className="mx-auto max-w-[1040px] px-5 pb-12 sm:px-8 sm:pb-16"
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
          <div className="mt-8 space-y-10">
            <div>
              <h3 className="text-[17px] font-semibold text-warning">
                Please check ({check.length})
              </h3>
              {check.length === 0 ? (
                <p className="mt-3 border-t border-line pt-3 text-[15px] text-muted">
                  Nothing needs checking in these filings.
                </p>
              ) : (
                <ol className="mt-3 divide-y divide-line border-y border-line">
                  {check.map((finding) => (
                    <li
                      key={finding.id}
                      id={finding.id}
                      tabIndex={-1}
                      className="scroll-mt-6 border-l-[3px] border-warning py-4 pl-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <h4 className="text-[16px] font-semibold text-ink sm:text-[17px]">
                        {finding.title}
                      </h4>
                      <FindingBody
                        finding={finding}
                        allFilings={story.filings}
                        onSelectFiling={onSelectFiling}
                      />
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div>
              <h3 className="text-[17px] font-semibold text-ink">
                Handled for you ({handled.length})
              </h3>
              {handled.length === 0 ? (
                <p className="mt-3 border-t border-line pt-3 text-[15px] text-muted">
                  No automatic clean-up was needed.
                </p>
              ) : (
                <div className="mt-3 divide-y divide-line border-y border-line">
                  {handled.map((finding) => (
                    <CollapsibleFindingRow
                      key={finding.id}
                      finding={finding}
                      allFilings={story.filings}
                      isOpen={openFindingIds.has(finding.id)}
                      onToggle={(isOpen) => onToggleFinding(finding.id, isOpen)}
                      onSelectFiling={onSelectFiling}
                    />
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-[17px] font-semibold text-ink">
                Good to know ({context.length})
              </h3>
              {context.length === 0 ? (
                <p className="mt-3 border-t border-line pt-3 text-[15px] text-muted">
                  No extra context notes for these filings.
                </p>
              ) : (
                <div className="mt-3 divide-y divide-line border-y border-line">
                  {context.map((finding) => (
                    <CollapsibleFindingRow
                      key={finding.id}
                      finding={finding}
                      allFilings={story.filings}
                      isOpen={openFindingIds.has(finding.id)}
                      onToggle={(isOpen) => onToggleFinding(finding.id, isOpen)}
                      onSelectFiling={onSelectFiling}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
