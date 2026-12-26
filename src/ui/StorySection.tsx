import type { CompanyStory } from '../domain/index.ts'
import { CheckGrid } from './CheckGrid.tsx'
import { ProfitTrendBars, RevenueTrendBars } from './HeadlineTrendBars.tsx'
import { KeepUnitsTogether } from './KeepUnitsTogether.tsx'

type StorySectionProps = {
  story: CompanyStory
  onJumpToFinding?: (findingId: string) => void
  onJumpToFindings?: () => void
  onJumpToInvalidFilings?: () => void
}

export function StorySection({
  story,
  onJumpToFinding,
  onJumpToFindings,
  onJumpToInvalidFilings,
}: StorySectionProps) {
  const { headlines, findingsByGroup, storyHeadline, storySentences } = story
  const checkFindings = findingsByGroup.check
  const invalidCount = story.invalidFilings.length
  const hasHeadlines = headlines.latestRevenue !== null
  const hasGrowthMultiple =
    headlines.growthSinceFirstFullYear.multipleDisplay !== null
  const growthSinceText =
    headlines.growthSinceFirstFullYear.sinceNote ??
    (headlines.growthSinceFirstFullYear.firstFullYearFy
      ? `since FY ${headlines.growthSinceFirstFullYear.firstFullYearFy}`
      : null)

  return (
    <section
      id="story"
      aria-label="Company story"
      className="mx-auto max-w-[1040px] scroll-mt-16 px-5 pt-5 pb-9 sm:px-8 sm:pt-6 sm:pb-11"
    >
      <div aria-label="Company story summary" className="min-w-0">
        <h2 className="font-serif text-[25px] leading-[1.18] font-semibold tracking-[-0.02em] text-balance text-ink [overflow-wrap:anywhere] sm:text-[31px] sm:leading-[1.14]">
          <KeepUnitsTogether text={storyHeadline} />
        </h2>
        <div className="mt-2.5 max-w-4xl space-y-1 text-[16px] leading-[1.5] italic text-muted [overflow-wrap:anywhere] sm:text-[16px] sm:leading-[1.48]">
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
          className="mt-4 border-y border-line py-3.5 sm:mt-5 sm:py-4"
        >
          <div
            className={`grid grid-cols-2 ${
              hasGrowthMultiple
                ? 'sm:grid-cols-3 sm:divide-x sm:divide-line'
                : 'divide-x divide-line'
            }`}
          >
            {headlines.latestRevenue ? (
              <div
                className={
                  hasGrowthMultiple
                    ? 'col-span-2 pb-3.5 max-sm:border-b max-sm:border-line sm:col-span-1 sm:pr-6 sm:pb-0'
                    : 'pr-3 sm:pr-6'
                }
              >
                <div className="text-[13px] text-muted sm:text-[14px]">
                  Latest revenue
                </div>
                <div className="tabular-nums mt-0.5 text-[28px] leading-none font-semibold tracking-[-0.025em] whitespace-nowrap text-ink sm:text-[32px]">
                  {headlines.latestRevenue.amountDisplay}
                </div>
                <div className="mt-1 text-[13px] leading-snug italic text-muted sm:text-[14px]">
                  <KeepUnitsTogether
                    text={headlines.latestRevenue.changeNote}
                  />
                </div>
                <RevenueTrendBars years={story.years} />
              </div>
            ) : null}

            {headlines.latestProfit ? (
              <div
                className={
                  hasGrowthMultiple
                    ? 'pt-3.5 pr-3 sm:px-6 sm:pt-0'
                    : 'pl-3 sm:pl-6'
                }
              >
                <div className="text-[13px] text-muted sm:text-[14px]">
                  Latest profit
                </div>
                <div
                  className={`tabular-nums mt-0.5 text-[22px] leading-none font-semibold tracking-[-0.025em] whitespace-nowrap sm:text-[32px] ${
                    headlines.latestProfit.isLoss ? 'text-loss' : 'text-profit'
                  }`}
                >
                  {headlines.latestProfit.amountDisplay}
                </div>
                <div className="mt-1 text-[13px] leading-snug whitespace-nowrap italic text-muted sm:text-[14px]">
                  FY {headlines.latestProfit.fy}
                </div>
                <ProfitTrendBars years={story.years} />
              </div>
            ) : null}

            {hasGrowthMultiple ? (
              <div className="border-l border-line pt-3.5 pl-3 sm:border-l-0 sm:pt-0 sm:pl-6">
                <div className="text-[13px] text-muted sm:text-[14px]">
                  Revenue growth
                </div>
                <div className="tabular-nums mt-0.5 text-[22px] leading-none font-semibold tracking-[-0.025em] whitespace-nowrap text-ink sm:text-[32px]">
                  {headlines.growthSinceFirstFullYear.multipleDisplay}
                </div>
                {growthSinceText ? (
                  <div className="mt-1 text-[13px] leading-snug italic text-muted sm:text-[14px]">
                    <KeepUnitsTogether text={growthSinceText} />
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </aside>
      ) : null}

      {invalidCount > 0 || checkFindings.length > 0 ? (
        <div className="mt-4 space-y-3 sm:mt-5">
          {invalidCount > 0 ? (
            <div
              aria-label="Unreadable records notice"
              className="rounded-[6px] border-l-[3px] border-warning bg-warning-bg px-4 py-2.5 sm:px-5"
            >
              <a
                href="#invalid-filings"
                onClick={(event) => {
                  if (onJumpToInvalidFilings) {
                    event.preventDefault()
                    onJumpToInvalidFilings()
                  }
                }}
                className="inline-flex min-h-11 items-center text-[15px] font-semibold text-warning hover:text-warning-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-[16px]"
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

          <CheckGrid
            findings={checkFindings}
            onJumpToFinding={onJumpToFinding}
            onJumpToFindings={onJumpToFindings}
          />
        </div>
      ) : null}
    </section>
  )
}
