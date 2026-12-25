import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { CompanyStory, ParsedFiling } from '../domain/index.ts'
import {
  buildConvertedRows,
  formatRawFieldLabel,
  formatRawFieldValue,
} from './filingViewerRows.ts'

type FilingViewerDialogProps = {
  filing: ParsedFiling | null
  story: CompanyStory
  onClose: () => void
  onJumpToFinding: (findingId: string) => void
}

export function FilingViewerDialog({
  filing,
  story,
  onClose,
  onJumpToFinding,
}: FilingViewerDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (filing) {
      if (!dialog.open) {
        const active = document.activeElement
        if (active instanceof HTMLElement && !dialog.contains(active)) {
          previousFocusRef.current = active
        }
        dialog.showModal()
      }
      closeButtonRef.current?.focus()
      return
    }

    if (dialog.open) {
      dialog.close()
    }
    const prev = previousFocusRef.current
    if (prev && prev.isConnected) {
      prev.focus()
      previousFocusRef.current = null
    }
  }, [filing])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target !== dialog) return
      const rect = dialog.getBoundingClientRect()
      const clickedOutside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      if (clickedOutside) onClose()
    }

    dialog.addEventListener('click', handleBackdropClick)
    return () => dialog.removeEventListener('click', handleBackdropClick)
  }, [onClose])

  const relatedFindings = filing
    ? story.findings.filter((f) => f.filingIds.includes(filing.id))
    : []
  const rawEntries = filing ? Object.entries(filing.raw) : []
  const convertedRows = filing ? buildConvertedRows(filing, story) : []

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="filing-viewer-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="fixed mt-auto mr-0 mb-0 ml-0 max-h-[85dvh] w-full max-w-full rounded-t-[12px] border-t border-line bg-surface p-0 text-ink shadow-none sm:mt-0 sm:ml-auto sm:h-dvh sm:max-h-dvh sm:w-[30rem] sm:rounded-none sm:border-t-0 sm:border-l sm:border-line"
    >
      {filing ? (
        <div className="flex h-full max-h-[85dvh] flex-col sm:max-h-dvh">
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
            <div>
              <p className="text-[13px] font-medium text-muted">
                Filing {filing.id}, FY {filing.effectiveFinancialYear}
              </p>
              <h2
                id="filing-viewer-title"
                className="mt-0.5 font-serif text-[22px] leading-snug font-semibold text-ink"
              >
                {filing.kind === 'other'
                  ? `Other filing: ${filing.form}`
                  : filing.form}
              </h2>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close filing viewer"
              onClick={onClose}
              className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-line bg-surface text-ink transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
            <section aria-label="As filed">
              <h3 className="text-[15px] font-semibold text-ink">As filed</h3>
              <dl className="mt-2.5 divide-y divide-line border-y border-line">
                {rawEntries.map(([key, value]) => (
                  <div
                    key={key}
                    className="grid grid-cols-[9.5rem_minmax(0,1fr)] gap-3 py-2.5 text-[15px]"
                  >
                    <dt className="text-muted">{formatRawFieldLabel(key)}</dt>
                    <dd className="tabular-nums font-medium [overflow-wrap:anywhere] text-ink">
                      {formatRawFieldValue(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section aria-label="Converted values">
              <h3 className="text-[15px] font-semibold text-ink">
                Converted values
              </h3>
              <dl className="mt-2.5 divide-y divide-line border-y border-line">
                {convertedRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-[9.5rem_minmax(0,1fr)] gap-3 py-2.5 text-[15px]"
                  >
                    <dt className="text-muted">{row.label}</dt>
                    <dd className="tabular-nums font-medium [overflow-wrap:anywhere] text-ink">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {relatedFindings.length > 0 ? (
              <section aria-label="Related findings">
                <h3 className="text-[15px] font-semibold text-ink">
                  Related findings
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {relatedFindings.map((finding) => (
                    <li key={finding.id}>
                      <a
                        href={`#${finding.id}`}
                        onClick={(event) => {
                          event.preventDefault()
                          onClose()
                          requestAnimationFrame(() => {
                            onJumpToFinding(finding.id)
                          })
                        }}
                        className="inline-flex min-h-11 items-center text-[15px] font-medium text-accent underline decoration-accent/45 underline-offset-4 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        {finding.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
