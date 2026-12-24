import { Download } from 'lucide-react'

type TopBarProps = {
  onDownloadRaw: () => void
}

export function TopBar({ onDownloadRaw }: TopBarProps) {
  return (
    <div className="border-b border-white/15">
      <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <span className="text-[15px] font-medium text-navy-muted">
          Company story
        </span>
        <button
          type="button"
          onClick={onDownloadRaw}
          className="inline-flex min-h-11 items-center gap-2 rounded-[6px] border border-white/25 px-3.5 text-[14px] font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <Download className="h-4 w-4 text-navy-muted" aria-hidden="true" />
          <span>Download filings (JSON)</span>
        </button>
      </div>
    </div>
  )
}
