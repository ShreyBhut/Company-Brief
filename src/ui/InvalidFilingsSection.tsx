import { ChevronRight } from 'lucide-react'
import type { InvalidFiling } from '../domain/index.ts'

type InvalidFilingsSectionProps = {
  invalidFilings: InvalidFiling[]
  isOpen: boolean
  onToggle: (nextOpen: boolean) => void
}

function InvalidFilingItem({ item }: { item: InvalidFiling }) {
  let heading = `Record ${item.index + 1}`
  if (item.id && item.form) {
    heading = `Record ${item.index + 1}: ${item.id} (${item.form})`
  } else if (item.id) {
    heading = `Record ${item.index + 1}: ${item.id}`
  } else if (item.form) {
    heading = `Record ${item.index + 1}: ${item.form}`
  }

  return (
    <li className="py-3 text-[15px]">
      <div className="font-medium text-ink [overflow-wrap:anywhere]">
        {heading}
      </div>
      <div className="mt-0.5 text-warning-ink [overflow-wrap:anywhere]">
        {item.reason}
      </div>
    </li>
  )
}

export function InvalidFilingsSection({
  invalidFilings,
  isOpen,
  onToggle,
}: InvalidFilingsSectionProps) {
  if (invalidFilings.length === 0) return null

  const count = invalidFilings.length
  const heading =
    count === 1
      ? "1 filing couldn't be read"
      : `${count.toLocaleString('en-IN')} filings couldn't be read`

  return (
    <section
      id="invalid-filings"
      tabIndex={-1}
      aria-labelledby="invalid-filings-heading"
      className="mx-auto max-w-[1040px] scroll-mt-16 px-5 pb-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-8 sm:pb-16"
    >
      <div className="pt-2 sm:pt-4">
        <details
          open={isOpen}
          onToggle={(event) => onToggle(event.currentTarget.open)}
          className="group border-l-[3px] border-warning bg-warning-bg px-4 py-3 sm:px-5 sm:py-4"
        >
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 marker:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            <h2
              id="invalid-filings-heading"
              className="font-serif text-[21px] leading-snug font-semibold text-warning sm:text-[24px]"
            >
              {heading}
            </h2>
            <ChevronRight
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-warning transition-transform group-open:rotate-90"
            />
          </summary>

          <p className="mt-1 text-[15px] text-warning-ink">
            These records were left out of the story, charts, and findings. Fix
            them in the source JSON and open the file again.
          </p>

          <ol className="mt-3 divide-y divide-warning/20 border-t border-warning/20">
            {invalidFilings.map((item) => (
              <InvalidFilingItem
                key={`${item.index}-${item.id ?? 'no-id'}`}
                item={item}
              />
            ))}
          </ol>
        </details>
      </div>
    </section>
  )
}
