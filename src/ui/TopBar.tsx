import { Download } from 'lucide-react'

type TopBarProps = {
  onDownloadRaw: () => void
}

export function TopBar({ onDownloadRaw }: TopBarProps) {
  return (
    <div className="border-b border-white/15">
      <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-8">
        <span className="whitespace-nowrap text-[15px] font-medium text-navy-muted">
          Company story
        </span>
        <button
          type="button"
          onClick={onDownloadRaw}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-[6px] border border-white/25 px-3 text-[13px] font-medium whitespace-nowrap text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-2 sm:px-3.5 sm:text-[14px]"
        >
          <Download className="h-4 w-4 text-navy-muted" aria-hidden="true" />
          <span>Download filings (JSON)</span>
        </button>
      </div>
    </div>
  )
}
