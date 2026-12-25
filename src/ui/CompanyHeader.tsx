import { KeepUnitsTogether } from './KeepUnitsTogether.tsx'

type CompanyHeaderProps = {
  company: string
  incorporatedDisplay: string | null
  latestAccountsFy: string | null
  note?: string
}

function getCompanyHeadingClass(length: number): string {
  if (length > 100) {
    return 'font-serif text-[20px] leading-[1.24] font-semibold tracking-[-0.015em] text-white [overflow-wrap:anywhere] sm:text-[26px]'
  }
  if (length > 60) {
    return 'font-serif text-[23px] leading-[1.2] font-semibold tracking-[-0.02em] text-white [overflow-wrap:anywhere] sm:text-[31px]'
  }
  return 'font-serif text-[28px] leading-[1.14] font-semibold tracking-[-0.02em] text-white [overflow-wrap:anywhere] sm:text-[38px]'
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
      className="mx-auto max-w-[1040px] px-5 pt-6 pb-7 sm:px-8 sm:pt-8 sm:pb-9"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <div className="min-w-0">
          <h1
            id="company-name"
            className={getCompanyHeadingClass(company.length)}
          >
            {company}
          </h1>
          {datesLine ? (
            <p className="mt-2.5 text-[15px] text-navy-muted sm:text-[16px]">
              <KeepUnitsTogether text={datesLine} />
            </p>
          ) : null}
        </div>

        {note ? (
          <p className="min-w-0 text-[14px] text-navy-muted [overflow-wrap:anywhere] sm:max-w-[28ch] sm:text-right">
            {note}
          </p>
        ) : null}
      </div>
    </section>
  )
}
