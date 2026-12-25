import { FolderOpen, RotateCcw } from 'lucide-react'
import type { ParseError } from '../domain/index.ts'

const EXAMPLE_JSON = `{
  "company": "Example Private Limited",
  "filings": [
    {
      "id": "F1",
      "form": "Incorporation",
      "filed": "2022-04-12",
      "financial_year": null,
      "directors": ["Asha Nair"],
      "capital_inr": 100000
    }
  ]
}`

type LoadErrorViewProps = {
  error: ParseError
  filename: string
  onLoadSample: () => void
  onOpenFile: () => void
}

function getErrorHeading(error: ParseError): string {
  switch (error.kind) {
    case 'empty':
      return 'This file is empty'
    case 'invalid_json':
      return "This isn't valid JSON"
    case 'invalid_shape':
      return "This file doesn't match the expected format"
    case 'too_large':
      return 'This file is too large'
  }
}

export function LoadErrorView({
  error,
  filename,
  onLoadSample,
  onOpenFile,
}: LoadErrorViewProps) {
  const heading = getErrorHeading(error)

  return (
    <section
      aria-labelledby="load-error-title"
      className="mx-auto max-w-[1040px] px-5 py-10 sm:px-8 sm:py-14"
    >
      <div
        role="alert"
        className="max-w-2xl border-l-[3px] border-warning bg-warning-bg px-4 py-5 sm:px-6"
      >
        <p className="text-[14px] font-medium text-warning-ink [overflow-wrap:anywhere]">
          Could not open {filename}
        </p>
        <h1
          id="load-error-title"
          className="mt-1 font-serif text-[26px] leading-tight font-semibold text-ink sm:text-[32px]"
        >
          {heading}
        </h1>

        {error.kind === 'empty' ? (
          <p className="mt-2.5 text-[16px] leading-relaxed text-warning-ink">
            There is no JSON text to read. Choose another file, paste JSON, or
            go back to the sample company.
          </p>
        ) : null}

        {error.kind === 'invalid_json' ? (
          <p className="mt-2.5 text-[15px] leading-relaxed text-warning-ink [overflow-wrap:anywhere]">
            Parser message: <span className="font-mono">{error.message}</span>
          </p>
        ) : null}

        {error.kind === 'invalid_shape' ? (
          <div className="mt-2.5 space-y-3 text-[15px] leading-relaxed text-warning-ink">
            <p className="[overflow-wrap:anywhere]">
              Expected a JSON object with a <strong>company</strong> name (text)
              and a <strong>filings</strong> list. Issue found: {error.message}
            </p>
            <pre
              aria-label="Example JSON format"
              className="whitespace-pre-wrap [overflow-wrap:anywhere] rounded-[6px] border border-warning/25 bg-surface p-3 text-[12px] leading-relaxed text-ink sm:p-3.5 sm:text-[13px]"
            >
              <code>{EXAMPLE_JSON}</code>
            </pre>
          </div>
        ) : null}

        {error.kind === 'too_large' ? (
          <p className="mt-2.5 text-[16px] leading-relaxed text-warning-ink">
            {error.message} Try a smaller JSON file.
          </p>
        ) : null}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onLoadSample}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[6px] bg-navy px-4 text-[15px] font-medium text-white transition-colors hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Load sample file</span>
        </button>

        <button
          type="button"
          onClick={onOpenFile}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[6px] border border-line bg-surface px-4 text-[15px] font-medium text-ink transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <FolderOpen className="h-4 w-4 text-muted" aria-hidden="true" />
          <span>Open another file</span>
        </button>
      </div>
    </section>
  )
}
