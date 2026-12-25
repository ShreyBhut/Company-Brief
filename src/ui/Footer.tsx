const SOURCE_CODE_URL = 'https://github.com/ShreyBhut/Company-Brief'

type FooterProps = {
  isSample: boolean
  showDownloads?: boolean
  onDownloadRaw: () => void
  onDownloadCleaned: () => void
}

export function Footer({
  isSample,
  showDownloads = true,
  onDownloadRaw,
  onDownloadCleaned,
}: FooterProps) {
  return (
    <footer className="border-t border-line bg-wash/60">
      <div className="mx-auto flex max-w-[1040px] flex-col gap-3 px-5 py-6 text-[14px] text-muted sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {showDownloads ? (
            <>
              <button
                type="button"
                onClick={onDownloadRaw}
                className="inline-flex min-h-11 cursor-pointer items-center font-medium whitespace-nowrap text-ink underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Download original JSON
              </button>

              <button
                type="button"
                onClick={onDownloadCleaned}
                className="inline-flex min-h-11 cursor-pointer items-center font-medium whitespace-nowrap text-ink underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Download cleaned data and findings (JSON)
              </button>
            </>
          ) : null}

          <a
            href={SOURCE_CODE_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center font-medium whitespace-nowrap text-ink underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Source code
          </a>
        </div>

        {isSample ? (
          <p className="text-[14px] text-muted sm:max-w-[22rem] sm:shrink-0 sm:text-right">
            Made-up data. A take-home project, not an official FileSure record.
          </p>
        ) : null}
      </div>
    </footer>
  )
}
