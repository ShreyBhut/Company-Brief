import type { CompanyStory, Finding } from '../domain/index.ts'
import { KeepUnitsTogether } from './KeepUnitsTogether.tsx'

type StorySectionProps = {
  story: CompanyStory
  onJumpToFinding?: (findingId: string) => void
  onJumpToInvalidFilings?: () => void
}

function CheckList({
  findings,
  onJumpToFinding,
}: {
  findings: Finding[]
  onJumpToFinding?: (findingId: string) => void
}) {
  if (findings.length === 0) return null

  return (
    <div
      aria-label="Things to check"
      className="border-l-[3px] border-warning bg-warning-bg px-4 py-3 sm:px-5 sm:py-3.5"
    >
      <h3 className="text-[15px] font-semibold text-warning sm:text-[16px]">
        {findings.length === 1
          ? '1 thing to check'
          : `${findings.length} things to check`}
      </h3>
      <ul className="mt-1.5 text-[14px] leading-snug text-warning-ink sm:text-[15px]">
        {findings.map((finding) => (
          <li key={finding.id}>
            <a
              href={`#${finding.id}`}
              onClick={(event) => {
                if (onJumpToFinding) {
                  event.preventDefault()
                  onJumpToFinding(finding.id)
                }
              }}
              className="inline-flex min-h-11 items-center py-1 underline decoration-warning/45 underline-offset-4 [overflow-wrap:anywhere] transition-colors hover:decoration-warning focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-9"
            >
              <span>
                <KeepUnitsTogether text={finding.title} />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function StorySection({
  story,
  onJumpToFinding,
  onJumpToInvalidFilings,
}: StorySectionProps) {
  const { headlines, findingsByGroup, storyHeadline, storySentences } = story
  const checkFindings = findingsByGroup.check
  const invalidCount = story.invalidFilings.length
  const hasHeadlines = headlines.latestRevenue !== null
  const hasGrowthMultiple =
    headlines.growthSinceFirstFullYear.multipleDisplay !== null

  return (
    <section
      aria-label="Company story"
      className="mx-auto max-w-[1040px] px-5 pt-6 pb-12 sm:px-8 sm:pt-9 sm:pb-16"
    >
      <div
        className={`grid grid-cols-1 gap-6 sm:gap-y-7 ${
          hasHeadlines
            ? 'lg:grid-cols-[1.55fr_1fr] lg:gap-x-12 lg:gap-y-6'
            : 'max-w-3xl'
        }`}
      >
        <div
          aria-label="Company story summary"
          className="min-w-0 lg:col-start-1 lg:row-start-1"
        >
          <h2 className="font-serif text-[26px] leading-[1.2] font-semibold tracking-[-0.02em] text-balance text-ink [overflow-wrap:anywhere] sm:text-[34px] sm:leading-[1.18]">
            <KeepUnitsTogether text={storyHeadline} />
          </h2>
          <div className="mt-3 space-y-2.5 text-[16px] leading-[1.58] text-muted [overflow-wrap:anywhere] sm:mt-4 sm:space-y-3 sm:text-[18px] sm:leading-[1.6]">
            {storySentences.map((sentence) => (
              <p key={sentence}>
                <KeepUnitsTogether text={sentence} />
              </p>
            ))}
          </div>
        </div>

        {hasHeadlines ? (
          <aside
            aria-label="Headline figures"
            className="border-y border-line py-3.5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-y-0 lg:border-l lg:border-l-line lg:py-0 lg:pl-10"
          >
            <div
              className={`grid grid-cols-2 lg:grid-cols-1 lg:divide-x-0 lg:divide-y lg:divide-line ${
                hasGrowthMultiple
                  ? 'sm:grid-cols-3 sm:divide-x sm:divide-line'
                  : 'divide-x divide-line'
              }`}
            >
              {headlines.latestRevenue ? (
                <div
                  className={
                    hasGrowthMultiple
                      ? 'col-span-2 border-b border-line pb-3.5 sm:col-span-1 sm:border-b-0 sm:pr-4 sm:pb-0 lg:pr-0 lg:pb-6'
                      : 'pr-3 sm:pr-4 lg:pr-0 lg:pb-6'
                  }
                >
                  <div className="text-[13px] text-muted sm:text-[14px]">
                    Latest revenue
                  </div>
                  <div className="tabular-nums mt-1 text-[28px] leading-none font-semibold tracking-[-0.025em] whitespace-nowrap text-ink sm:text-[24px] lg:mt-1.5 lg:text-[42px]">
                    {headlines.latestRevenue.amountDisplay}
                  </div>
                  <div className="mt-1.5 text-[13px] leading-snug text-muted sm:mt-2 sm:text-[14px]">
                    <KeepUnitsTogether
                      text={headlines.latestRevenue.changeNote}
                    />
                  </div>
                </div>
              ) : null}

              {headlines.latestProfit ? (
                <div
                  className={
                    hasGrowthMultiple
                      ? 'pt-3.5 pr-3 sm:px-4 sm:pt-0 lg:px-0 lg:py-6'
                      : 'pl-3 sm:pl-4 lg:px-0 lg:py-6'
                  }
                >
                  <div className="text-[13px] text-muted sm:text-[14px]">
                    Latest profit
                  </div>
                  <div
                    className={`tabular-nums mt-1 text-[22px] leading-none font-semibold tracking-[-0.025em] whitespace-nowrap sm:text-[24px] lg:mt-1.5 lg:text-[42px] ${
                      headlines.latestProfit.isLoss
                        ? 'text-loss'
                        : 'text-profit'
                    }`}
                  >
                    {headlines.latestProfit.amountDisplay}
                  </div>
                  <div className="mt-1.5 text-[13px] leading-snug whitespace-nowrap text-muted sm:mt-2 sm:text-[14px]">
                    FY {headlines.latestProfit.fy}
                  </div>
                </div>
              ) : null}

              {hasGrowthMultiple ? (
                <div className="border-l border-line pt-3.5 pl-3 sm:border-l-0 sm:pt-0 sm:pl-4 lg:pt-6 lg:pl-0">
                  <div className="text-[13px] text-muted sm:text-[14px]">
                    Revenue growth
                  </div>
                  <div className="tabular-nums mt-1 text-[22px] leading-none font-semibold tracking-[-0.025em] whitespace-nowrap text-ink sm:text-[24px] lg:mt-1.5 lg:text-[42px]">
                    {headlines.growthSinceFirstFullYear.multipleDisplay}
                  </div>
                  {headlines.growthSinceFirstFullYear.firstFullYearFy ? (
                    <div className="mt-1.5 text-[13px] leading-snug text-muted sm:mt-2 sm:text-[14px]">
                      since{' '}
                      <span className="whitespace-nowrap">
                        FY {headlines.growthSinceFirstFullYear.firstFullYearFy}
                      </span>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </aside>
        ) : null}

        {invalidCount > 0 || checkFindings.length > 0 ? (
          <div className="space-y-4 lg:col-start-1 lg:row-start-2">
            {invalidCount > 0 ? (
              <div
                aria-label="Unreadable records notice"
                className="border-l-[3px] border-warning bg-warning-bg px-4 py-3 sm:px-5"
              >
                <a
                  href="#invalid-filings"
                  onClick={(event) => {
                    if (onJumpToInvalidFilings) {
                      event.preventDefault()
                      onJumpToInvalidFilings()
                    }
                  }}
                  className="inline-flex min-h-11 items-center text-[15px] font-semibold text-warning underline decoration-warning/45 underline-offset-4 hover:decoration-warning focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-[16px]"
                >
                  {invalidCount === 1
                    ? "1 filing couldn't be read"
                    : `${invalidCount.toLocaleString('en-IN')} filings couldn't be read`}
                </a>
                <p className="mt-0.5 text-[14px] text-warning-ink">
                  Shown separately from findings. Select to view the reasons.
                </p>
              </div>
            ) : null}

            <CheckList
              findings={checkFindings}
              onJumpToFinding={onJumpToFinding}
            />
          </div>
        ) : null}
      </div>
    </section>
  )
}
