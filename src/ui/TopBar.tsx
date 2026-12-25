import { Download, FolderOpen } from 'lucide-react'

type TopBarProps = {
  onOpenFile: () => void
  onDownloadRaw: () => void
  showDownload?: boolean
}

export function TopBar({
  onOpenFile,
  onDownloadRaw,
  showDownload = true,
}: TopBarProps) {
  return (
    <div className="border-b border-white/15">
      <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-2 px-4 py-1.5 sm:gap-4 sm:px-8">
        <span className="text-[15px] font-medium whitespace-nowrap text-navy-muted">
          Company story
        </span>
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            aria-label="Open another file"
            onClick={onOpenFile}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] border border-white/25 px-2.5 text-[13px] font-medium whitespace-nowrap text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-2 sm:px-3.5 sm:text-[14px]"
          >
            <FolderOpen
              className="h-4 w-4 text-navy-muted"
              aria-hidden="true"
            />
            <span className="sm:hidden">Open</span>
            <span className="hidden sm:inline">Open another file</span>
          </button>

          {showDownload ? (
            <button
              type="button"
              aria-label="Download filings (JSON)"
              onClick={onDownloadRaw}
              className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] border border-white/25 px-2.5 text-[13px] font-medium whitespace-nowrap text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-2 sm:px-3.5 sm:text-[14px]"
            >
              <Download
                className="h-4 w-4 text-navy-muted"
                aria-hidden="true"
              />
              <span className="sm:hidden">Download</span>
              <span className="hidden sm:inline">Download filings (JSON)</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
