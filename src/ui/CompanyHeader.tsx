type CompanyHeaderProps = {
  company: string
  incorporatedDisplay: string | null
  latestAccountsFy: string | null
  note?: string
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
        <div>
          <h1
            id="company-name"
            className="font-serif text-[28px] leading-[1.14] font-semibold tracking-[-0.02em] text-white sm:text-[38px]"
          >
            {company}
          </h1>
          {datesLine ? (
            <p className="mt-2.5 text-[15px] text-navy-muted sm:text-[16px]">
              {datesLine}
            </p>
          ) : null}
        </div>

        {note ? (
          <p className="text-[14px] text-navy-muted sm:max-w-[28ch] sm:text-right">
            {note}
          </p>
        ) : null}
      </div>
    </section>
  )
}
