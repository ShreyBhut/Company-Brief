import {
  Building2,
  ChevronRight,
  FileText,
  Landmark,
  PieChart,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react'
import type { TimelineEvent, YearStoryRow } from '../domain/index.ts'
import { HATCH_STYLE } from './chartStyles.ts'

function getEventIcon(kind: TimelineEvent['kind']) {
  switch (kind) {
    case 'incorporation':
      return Building2
    case 'share_allotment':
      return PieChart
    case 'loan':
      return Landmark
    case 'director_change':
      return Users
    default:
      return FileText
  }
}

export function TimelineNode({
  row,
  hasMissingAccountsFinding,
}: {
  row: YearStoryRow
  hasMissingAccountsFinding: boolean
}) {
  const { accounts } = row
  if (!accounts) {
    return (
      <span
        aria-hidden="true"
        className={`absolute top-2 left-0 z-10 h-[15px] w-[15px] rounded-full border-2 border-dashed bg-surface ring-4 ring-surface ${
          hasMissingAccountsFinding ? 'border-warning' : 'border-muted'
        }`}
      />
    )
  }
  if (accounts.status === 'unreadable_figures') {
    return (
      <span
        aria-hidden="true"
        className="absolute top-2 left-0 z-10 h-[15px] w-[15px] rounded-full border-2 border-warning bg-warning-bg ring-4 ring-surface"
      />
    )
  }
  if (accounts.isLikelyAdjusted) {
    return (
      <span
        aria-hidden="true"
        className="absolute top-2 left-0 z-10 h-[15px] w-[15px] rounded-full border border-navy ring-4 ring-surface"
        style={HATCH_STYLE.revenue}
      />
    )
  }
  if (accounts.isRevised) {
    return (
      <span
        aria-hidden="true"
        className="absolute top-2 left-[1px] z-10 h-[13px] w-[13px] rounded-full bg-accent ring-4 ring-surface"
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      className="absolute top-2 left-[1px] z-10 h-[13px] w-[13px] rounded-full bg-navy ring-4 ring-surface"
    />
  )
}

export function EventRowButton({
  icon: Icon,
  filedDisplay,
  label,
  muted = false,
  note,
  onClick,
}: {
  icon: typeof FileText
  filedDisplay?: string
  label: string
  muted?: boolean
  note?: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-left transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-9 lg:py-1.5"
    >
      <Icon
        aria-hidden="true"
        className="h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-ink"
      />
      <span className="min-w-0 flex-1">
        <span
          className={`block text-[15px] leading-snug [overflow-wrap:anywhere] ${
            muted ? 'text-muted group-hover:text-ink' : 'text-ink'
          }`}
        >
          {filedDisplay ? (
            <span className="text-muted">Filed {filedDisplay}: </span>
          ) : null}
          {label}
        </span>
        {note ? (
          <span className="mt-0.5 block text-[13px] text-muted">{note}</span>
        ) : null}
      </span>
      <ChevronRight
        aria-hidden="true"
        className="h-4 w-4 shrink-0 text-muted/70 transition-colors group-hover:text-ink"
      />
    </button>
  )
}

export function TimelineEventLine({
  event,
  onSelectFiling,
}: {
  event: TimelineEvent
  onSelectFiling: (filingId: string, filingIndex?: number) => void
}) {
  const single = event.items.length === 1 ? event.items[0] : undefined
  if (single) {
    return (
      <li>
        <EventRowButton
          icon={getEventIcon(event.kind)}
          filedDisplay={event.filedDisplay}
          label={single.label}
          onClick={() => onSelectFiling(single.filingId, single.filingIndex)}
        />
      </li>
    )
  }

  return (
    <li>
      <div className="rounded-[6px] bg-wash/50 px-2 py-1.5">
        <div className="flex items-center gap-2 px-0.5 pb-1 text-[13px] font-medium text-muted">
          <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Filed {event.filedDisplay}: Director change</span>
        </div>
        <ul className="space-y-0.5">
          {event.items.map((item) => {
            const isLeft = item.label.toLowerCase().includes(' left')
            return (
              <li key={`${item.filingId}-${item.filingIndex}`}>
                <EventRowButton
                  icon={isLeft ? UserMinus : UserPlus}
                  label={item.label}
                  onClick={() =>
                    onSelectFiling(item.filingId, item.filingIndex)
                  }
                />
              </li>
            )
          })}
        </ul>
      </div>
    </li>
  )
}
