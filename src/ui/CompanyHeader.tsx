import { KeepUnitsTogether } from './KeepUnitsTogether.tsx'

type CompanyHeaderProps = {
  company: string
  incorporatedDisplay: string | null
  latestAccountsFy: string | null
  note?: string
}

function getCompanyHeadingClass(length: number): string {
  if (length > 100) {
    return 'font-serif text-[19px] leading-[1.22] font-semibold tracking-[-0.015em] text-white [overflow-wrap:anywhere] sm:text-[23px]'
  }
  if (length > 60) {
    return 'font-serif text-[21px] leading-[1.2] font-semibold tracking-[-0.02em] text-white [overflow-wrap:anywhere] sm:text-[26px]'
  }
  return 'font-serif text-[24px] leading-[1.15] font-semibold tracking-[-0.02em] text-white [overflow-wrap:anywhere] sm:text-[30px]'
}

export function CompanyHeader({
  company,
  incorporatedDisplay,
  latestAccountsFy,
  note,
}: CompanyHeaderProps) {
  const datesLine = [
    incorporatedDisplay ? `Incorporated ${incorporatedDisplay}.` : null,
    latestAccountsFy ? `Latest accounts: FY ${latestAccountsFy}.` : null,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <section
      aria-labelledby="company-name"
      className="mx-auto max-w-[1040px] px-5 pt-3.5 pb-4 sm:px-8 sm:pt-4 sm:pb-4.5"
    >
      <div className="min-w-0">
        <h1
          id="company-name"
          className={getCompanyHeadingClass(company.length)}
        >
          {company}
        </h1>
        {datesLine || note ? (
          <div className="mt-1.5 flex flex-col gap-0.5 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-4">
            {datesLine ? (
              <p className="text-[14px] text-navy-muted sm:text-[15px]">
                <KeepUnitsTogether text={datesLine} />
              </p>
            ) : null}
            {note ? (
              <p className="text-[13px] text-navy-muted/90 [overflow-wrap:anywhere] sm:text-[14px]">
                {note}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}
