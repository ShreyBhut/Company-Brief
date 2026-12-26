import { useId } from 'react'
import type { StoryView } from '../domain/index.ts'

type ViewSwitchProps = {
  view: StoryView
  onChange: (nextView: StoryView) => void
  flaggedUnitYears: string[]
}

function formatYearList(years: string[]): string {
  const labeled = years.map((fy) => `FY ${fy}`)
  if (labeled.length === 0) return ''
  if (labeled.length === 1) return labeled[0] ?? ''
  if (labeled.length === 2) return `${labeled[0]} and ${labeled[1]}`
  return `${labeled.slice(0, -1).join(', ')}, and ${labeled[labeled.length - 1]}`
}

export function ViewSwitch({
  view,
  onChange,
  flaggedUnitYears,
}: ViewSwitchProps) {
  const groupName = useId()
  const explanation =
    flaggedUnitYears.length > 0
      ? `${formatYearList(flaggedUnitYears)} looks like a unit mistake. Likely figures uses probable values; As filed shows exact numbers from the filing.`
      : 'No unit mistakes were flagged, so both views show the same numbers.'

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <fieldset className="inline-flex w-fit items-center rounded-[6px] border border-line bg-wash p-0.5">
        <legend className="sr-only">Choose how numbers are displayed</legend>

        <label
          className={`inline-flex min-h-11 cursor-pointer items-center rounded-[5px] px-3.5 text-[14px] font-medium whitespace-nowrap has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
            view === 'likely'
              ? 'bg-navy text-white'
              : 'text-ink hover:bg-surface/70'
          }`}
        >
          <input
            type="radio"
            name={groupName}
            value="likely"
            checked={view === 'likely'}
            onChange={() => onChange('likely')}
            className="sr-only"
          />
          <span>Likely figures</span>
        </label>

        <label
          className={`inline-flex min-h-11 cursor-pointer items-center rounded-[5px] px-3.5 text-[14px] font-medium whitespace-nowrap has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
            view === 'filed'
              ? 'bg-navy text-white'
              : 'text-ink hover:bg-surface/70'
          }`}
        >
          <input
            type="radio"
            name={groupName}
            value="filed"
            checked={view === 'filed'}
            onChange={() => onChange('filed')}
            className="sr-only"
          />
          <span>As filed</span>
        </label>
      </fieldset>

      <p className="max-w-xl text-[14px] leading-snug italic text-muted">
        {explanation}
      </p>
    </div>
  )
}
