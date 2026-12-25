import { FolderOpen, RotateCcw } from 'lucide-react'

type NoFilingsViewProps = {
  company: string
  isSample: boolean
  onOpenFile: () => void
  onLoadSample: () => void
}

export function NoFilingsView({
  company,
  isSample,
  onOpenFile,
  onLoadSample,
}: NoFilingsViewProps) {
  return (
    <section
      aria-labelledby="no-filings-heading"
      className="mx-auto max-w-[1040px] px-5 py-10 sm:px-8 sm:py-14"
    >
      <div className="max-w-xl">
        <h2
          id="no-filings-heading"
          className="font-serif text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink sm:text-[34px]"
        >
          No filings yet
        </h2>
        <p className="mt-3 text-[16px] leading-relaxed text-muted [overflow-wrap:anywhere] sm:text-[18px]">
          This file has no filings on record for {company}.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenFile}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[6px] bg-navy px-4 text-[15px] font-medium text-white transition-colors hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <FolderOpen className="h-4 w-4" aria-hidden="true" />
            <span>Open another file</span>
          </button>

          {!isSample ? (
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[6px] border border-line bg-surface px-4 text-[15px] font-medium text-ink transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <RotateCcw className="h-4 w-4 text-muted" aria-hidden="true" />
              <span>Load sample file</span>
            </button>
          ) : null}
        </div>
      </div>
    </section>
  )
}
