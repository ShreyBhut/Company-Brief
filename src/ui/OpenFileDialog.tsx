import { Upload, X } from 'lucide-react'
import { useEffect, useRef, useState, type DragEvent } from 'react'
import { PROBLEM_EXAMPLES, type ProblemExample } from './problemExamples.ts'

type OpenFileDialogProps = {
  isOpen: boolean
  isSample: boolean
  onClose: () => void
  onLoadFile: (file: File) => void
  onLoadText: (rawText: string, filename: string, isSample?: boolean) => void
  onLoadSample: () => void
}

export function OpenFileDialog({
  isOpen,
  isSample,
  onClose,
  onLoadFile,
  onLoadText,
  onLoadSample,
}: OpenFileDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const [pastedText, setPastedText] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [loadingExampleId, setLoadingExampleId] = useState<string | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen) {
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
  }, [isOpen])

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

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files[0]
    if (!file) return
    onLoadFile(file)
    onClose()
  }

  const handleExampleClick = async (example: ProblemExample) => {
    setLoadingExampleId(example.id)
    try {
      const text = await example.load()
      onLoadText(text, example.filename, false)
      onClose()
    } finally {
      setLoadingExampleId(null)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="open-file-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="fixed mt-auto mr-0 mb-0 ml-0 max-h-[88dvh] w-full max-w-full rounded-t-[12px] border-t border-line bg-surface p-0 text-ink shadow-none sm:mt-0 sm:ml-auto sm:h-dvh sm:max-h-dvh sm:w-[32rem] sm:rounded-none sm:border-t-0 sm:border-l sm:border-line"
    >
      {isOpen ? (
        <div className="flex h-full max-h-[88dvh] flex-col sm:max-h-dvh">
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6 sm:py-3">
            <div>
              <h2
                id="open-file-title"
                className="font-serif text-[22px] leading-snug font-semibold text-ink"
              >
                Open another file
              </h2>
              <p className="mt-0.5 text-[14px] text-muted">
                Your file stays on this device. Nothing is uploaded.
              </p>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close open file dialog"
              onClick={onClose}
              className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-line bg-surface text-ink transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:space-y-4 sm:px-6 sm:py-4">
            <section aria-label="Drop or choose a JSON file">
              <div
                onDragOver={(event) => {
                  event.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                data-testid="file-drop-zone"
                className={`rounded-[6px] border border-dashed px-4 py-6 text-center transition-colors sm:py-3.5 ${
                  isDragging
                    ? 'border-accent bg-wash'
                    : 'border-ink/25 bg-wash/40'
                }`}
              >
                <Upload
                  className="mx-auto h-5 w-5 text-muted"
                  aria-hidden="true"
                />
                <p className="mt-2 text-[15px] font-medium text-ink sm:mt-1">
                  Drop a JSON file here
                </p>
                <p className="mt-1 text-[13px] text-muted sm:mt-0.5">
                  Maximum size 5 MB
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  aria-label="Choose JSON file"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) {
                      onLoadFile(file)
                      onClose()
                    }
                    event.target.value = ''
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-3 inline-flex min-h-11 cursor-pointer items-center rounded-[6px] bg-navy px-4 text-[14px] font-medium text-white transition-colors hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:mt-2.5"
                >
                  Choose file
                </button>
              </div>
            </section>

            <section aria-label="Paste JSON">
              <label
                htmlFor="paste-json-input"
                className="block text-[15px] font-semibold text-ink"
              >
                Or paste JSON
              </label>
              <textarea
                id="paste-json-input"
                rows={3}
                value={pastedText}
                onChange={(event) => setPastedText(event.target.value)}
                placeholder='{ "company": "Example Pvt Ltd", "filings": [] }'
                className="mt-2 w-full rounded-[6px] border border-line bg-surface p-3 font-mono text-[13px] text-ink placeholder:text-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:mt-1.5 sm:p-2.5"
              />
              <button
                type="button"
                onClick={() => {
                  onLoadText(pastedText, 'pasted-filings.json', false)
                  onClose()
                }}
                className="mt-2.5 inline-flex min-h-11 cursor-pointer items-center rounded-[6px] border border-line bg-surface px-4 text-[14px] font-medium text-ink transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:mt-2"
              >
                Load pasted JSON
              </button>
            </section>

            <section
              aria-label="Try a problem file"
              className="border-t border-line pt-5 sm:pt-3.5"
            >
              <h3 className="text-[15px] font-semibold text-ink">
                Try a problem file
              </h3>
              <p className="mt-1 text-[14px] text-muted sm:mt-0.5 sm:text-[13px]">
                See empty, broken, unusual, or very large files in one click.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-2.5 sm:gap-1.5">
                {PROBLEM_EXAMPLES.map((example) => (
                  <button
                    key={example.id}
                    type="button"
                    disabled={loadingExampleId !== null}
                    onClick={() => void handleExampleClick(example)}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-start rounded-[6px] border border-line bg-surface px-3 py-2 text-left text-[14px] font-medium text-ink transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-60"
                  >
                    {loadingExampleId === example.id
                      ? 'Loading…'
                      : example.label}
                  </button>
                ))}
              </div>
            </section>

            {!isSample ? (
              <div className="border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => {
                    onLoadSample()
                    onClose()
                  }}
                  className="inline-flex min-h-11 cursor-pointer items-center text-[14px] font-medium text-accent underline decoration-accent/45 underline-offset-4 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Return to sample company
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
