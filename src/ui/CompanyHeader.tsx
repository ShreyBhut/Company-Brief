import { FolderOpen } from 'lucide-react'
import { KeepUnitsTogether } from './KeepUnitsTogether.tsx'

type CompanyHeaderProps = {
  company: string
  incorporatedDisplay: string | null
  latestAccountsFy: string | null
  onOpenFile: () => void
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
  onOpenFile,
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
      className="mx-auto flex max-w-[1040px] flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-8 sm:py-5"
    >
      <div className="min-w-0">
        <h1
          id="company-name"
          className={getCompanyHeadingClass(company.length)}
        >
          {company}
        </h1>
        {datesLine ? (
          <p className="mt-1.5 font-serif text-[14px] italic text-navy-muted sm:text-[15px]">
            <KeepUnitsTogether text={datesLine} />
          </p>
        ) : null}
      </div>

      <button
        type="button"
        aria-label="Open another file"
        onClick={onOpenFile}
        className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-[6px] border border-white/25 px-3 text-[13px] font-medium whitespace-nowrap text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:self-auto sm:gap-2 sm:px-3.5 sm:text-[14px]"
      >
        <FolderOpen className="h-4 w-4 text-navy-muted" aria-hidden="true" />
        <span>Open another file</span>
      </button>
    </section>
  )
}
