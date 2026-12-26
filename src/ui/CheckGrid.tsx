import { ChevronRight } from 'lucide-react'
import type { Finding } from '../domain/index.ts'
import { FindingIcon } from './FindingIcon.tsx'
import { formatFindingYears } from './findingYears.ts'
import { KeepUnitsTogether } from './KeepUnitsTogether.tsx'

const MAX_CHECK_ITEMS = 4

type CheckGridProps = {
  findings: Finding[]
  onJumpToFinding?: (findingId: string) => void
  onJumpToFindings?: () => void
}

export function CheckGrid({
  findings,
  onJumpToFinding,
  onJumpToFindings,
}: CheckGridProps) {
  if (findings.length === 0) return null

  const visible = findings.slice(0, MAX_CHECK_ITEMS)
  const remaining = findings.length - visible.length

  return (
    <details aria-label="Things to check" className="group block">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-[4px] border border-[#6b3e26]/35 bg-[#f4ebe4] px-2.5 py-1 align-top text-[14px] font-semibold text-[#5c341e] transition-colors marker:hidden hover:border-[#6b3e26]/65 hover:bg-[#eee1d7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:min-h-8 sm:text-[15px]">
        <span>
          {findings.length === 1
            ? '1 thing to check'
            : `${findings.length} things to check`}
        </span>
        <ChevronRight
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-[#5c341e]/80 transition-transform group-open:rotate-90"
        />
      </summary>

      <div className="mt-2.5">
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5">
          {visible.map((finding) => {
            const yearLabel = formatFindingYears(finding.financialYears)
            const yearAlreadyInTitle =
              yearLabel !== null && finding.title.includes(yearLabel)
            return (
              <li key={finding.id} className="min-w-0">
                <a
                  href={`#${finding.id}`}
                  onClick={(event) => {
                    if (onJumpToFinding) {
                      event.preventDefault()
                      onJumpToFinding(finding.id)
                    }
                  }}
                  className="group/item flex h-full min-h-12 items-center gap-2.5 rounded-[6px] border border-warning/30 bg-warning-bg px-3 py-2 text-warning-ink transition-colors hover:border-warning focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <FindingIcon
                    kind={finding.kind}
                    className="h-4 w-4 shrink-0 text-warning"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] leading-snug font-medium text-ink [overflow-wrap:anywhere]">
                      <KeepUnitsTogether text={finding.title} />
                    </span>
                    {yearLabel && !yearAlreadyInTitle ? (
                      <span className="mt-0.5 block text-[13px] leading-tight text-warning-ink tabular-nums">
                        {yearLabel}
                      </span>
                    ) : null}
                  </span>
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-warning/70 transition-colors group-hover/item:text-warning"
                    aria-hidden="true"
                  />
                </a>
              </li>
            )
          })}
        </ul>

        {remaining > 0 ? (
          <div className="mt-2 flex justify-end">
            <a
              href="#findings"
              onClick={(event) => {
                if (onJumpToFindings) {
                  event.preventDefault()
                  onJumpToFindings()
                }
              }}
              className="inline-flex min-h-11 items-center gap-1 rounded-[6px] px-1.5 text-[14px] font-medium text-warning-ink transition-colors hover:bg-warning-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-7"
            >
              <span>{remaining} more to check</span>
              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        ) : null}
      </div>
    </details>
  )
}
