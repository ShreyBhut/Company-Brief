import type { CompanyStory, Finding } from '../domain/index.ts'

type StorySectionProps = {
  story: CompanyStory
  onJumpToFinding?: (findingId: string) => void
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
      <ul className="mt-2 space-y-1.5 text-[14px] leading-snug text-warning-ink sm:text-[15px]">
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
              className="inline-flex min-h-7 items-center underline decoration-warning/45 underline-offset-4 transition-colors hover:decoration-warning focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {finding.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function StorySection({ story, onJumpToFinding }: StorySectionProps) {
  const { headlines, findingsByGroup, storyHeadline, storySentences } = story
  const checkFindings = findingsByGroup.check

  return (
    <section
      aria-label="Company story"
      className="mx-auto max-w-[1040px] px-5 pt-6 pb-12 sm:px-8 sm:pt-9 sm:pb-16"
    >
      <div className="grid grid-cols-1 gap-6 sm:gap-y-7 lg:grid-cols-[1.55fr_1fr] lg:gap-x-12 lg:gap-y-6">
        <div
          aria-label="Company story summary"
          className="lg:col-start-1 lg:row-start-1"
        >
          <h2 className="font-serif text-[26px] leading-[1.2] font-semibold tracking-[-0.02em] text-balance text-ink sm:text-[34px] sm:leading-[1.18]">
            {storyHeadline}
          </h2>
          <div className="mt-3 space-y-2.5 text-[16px] leading-[1.58] text-muted sm:mt-4 sm:space-y-3 sm:text-[18px] sm:leading-[1.6]">
            {storySentences.map((sentence) => (
              <p key={sentence}>{sentence}</p>
            ))}
          </div>
        </div>

        <aside
          aria-label="Headline figures"
          className="border-y border-line py-3.5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-y-0 lg:border-l lg:border-l-line lg:py-0 lg:pl-10"
        >
          <div className="grid grid-cols-3 divide-x divide-line lg:grid-cols-1 lg:divide-x-0 lg:divide-y">
            {headlines.latestRevenue ? (
              <div className="pr-2 lg:pr-0 lg:pb-6">
                <div className="text-[12px] text-muted sm:text-[14px]">
                  Latest revenue
                </div>
                <div className="tabular-nums mt-1 text-[18px] leading-none font-semibold tracking-[-0.025em] whitespace-nowrap text-ink min-[380px]:text-[21px] lg:mt-1.5 lg:text-[42px]">
                  {headlines.latestRevenue.amountDisplay}
                </div>
                <div className="mt-1.5 text-[12px] leading-snug text-muted sm:mt-2 sm:text-[14px]">
                  {headlines.latestRevenue.changeNote}
                </div>
              </div>
            ) : null}

            {headlines.latestProfit ? (
              <div className="px-2 lg:px-0 lg:py-6">
                <div className="text-[12px] text-muted sm:text-[14px]">
                  Latest profit
                </div>
                <div
                  className={`tabular-nums mt-1 text-[18px] leading-none font-semibold tracking-[-0.025em] whitespace-nowrap min-[380px]:text-[21px] lg:mt-1.5 lg:text-[42px] ${
                    headlines.latestProfit.isLoss ? 'text-loss' : 'text-profit'
                  }`}
                >
                  {headlines.latestProfit.amountDisplay}
                </div>
                <div className="mt-1.5 text-[12px] leading-snug text-muted sm:mt-2 sm:text-[14px]">
                  FY {headlines.latestProfit.fy}
                </div>
              </div>
            ) : null}

            <div className="pl-2 lg:pt-6 lg:pl-0">
              <div className="text-[12px] text-muted sm:text-[14px]">
                Revenue growth
              </div>
              <div className="tabular-nums mt-1 text-[18px] leading-none font-semibold tracking-[-0.025em] whitespace-nowrap text-ink min-[380px]:text-[21px] lg:mt-1.5 lg:text-[42px]">
                {headlines.growthSinceFirstFullYear.multipleDisplay ?? '—'}
              </div>
              <div className="mt-1.5 text-[12px] leading-snug text-muted sm:mt-2 sm:text-[14px]">
                {headlines.growthSinceFirstFullYear.firstFullYearFy
                  ? `since FY ${headlines.growthSinceFirstFullYear.firstFullYearFy}`
                  : 'not enough years'}
              </div>
            </div>
          </div>
        </aside>

        {checkFindings.length > 0 ? (
          <div className="lg:col-start-1 lg:row-start-2">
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
