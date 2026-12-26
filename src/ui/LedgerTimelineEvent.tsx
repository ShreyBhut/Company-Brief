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

export type EventTone = 'neutral' | 'muted' | 'accent' | 'profit' | 'warning'

const ICON_TONE_CLASSES: Record<EventTone, string> = {
  neutral: 'bg-wash text-navy',
  muted: 'bg-wash text-muted',
  accent: 'bg-[#eef2fb] text-accent',
  profit: 'bg-[#edf7f2] text-profit',
  warning: 'bg-warning-bg text-warning',
}

function getEventIconAndTone(kind: TimelineEvent['kind']): {
  icon: typeof FileText
  tone: EventTone
} {
  switch (kind) {
    case 'incorporation':
      return { icon: Building2, tone: 'accent' }
    case 'share_allotment':
      return { icon: PieChart, tone: 'profit' }
    case 'loan':
      return { icon: Landmark, tone: 'warning' }
    case 'director_change':
      return { icon: Users, tone: 'neutral' }
    default:
      return { icon: FileText, tone: 'neutral' }
  }
}

function splitEventLabel(
  kind: TimelineEvent['kind'],
  label: string,
  filedDisplay?: string,
): { title: string; meta: string | null } {
  if (kind === 'incorporation') {
    const marker = '; directors: '
    const idx = label.indexOf(marker)
    if (idx !== -1) {
      const title = label.slice(0, idx)
      const directors = label.slice(idx + marker.length)
      const meta = filedDisplay
        ? `${filedDisplay} · Directors: ${directors}`
        : `Directors: ${directors}`
      return { title, meta }
    }
  }
  return {
    title: label,
    meta: filedDisplay ? `Filed ${filedDisplay}` : null,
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
        className={`absolute top-3 left-0 z-10 h-[15px] w-[15px] rounded-full border-2 border-dashed bg-surface ring-4 ring-surface ${
          hasMissingAccountsFinding ? 'border-warning' : 'border-muted'
        }`}
      />
    )
  }
  if (accounts.status === 'unreadable_figures') {
    return (
      <span
        aria-hidden="true"
        className="absolute top-3 left-0 z-10 h-[15px] w-[15px] rounded-full border-2 border-warning bg-warning-bg ring-4 ring-surface"
      />
    )
  }
  if (accounts.isLikelyAdjusted) {
    return (
      <span
        aria-hidden="true"
        className="absolute top-3 left-0 z-10 h-[15px] w-[15px] rounded-full border border-navy ring-4 ring-surface"
        style={HATCH_STYLE.revenue}
      />
    )
  }
  if (accounts.isRevised) {
    return (
      <span
        aria-hidden="true"
        className="absolute top-3 left-[1px] z-10 h-[13px] w-[13px] rounded-full bg-accent ring-4 ring-surface"
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      className="absolute top-3 left-[1px] z-10 h-[13px] w-[13px] rounded-full bg-navy ring-4 ring-surface"
    />
  )
}

export function EventRowButton({
  icon: Icon,
  tone = 'neutral',
  label,
  meta,
  muted = false,
  onClick,
}: {
  icon: typeof FileText
  tone?: EventTone
  label: string
  meta?: string | null
  muted?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[6px] px-2 py-2 text-left transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:min-h-10 lg:py-1.5"
    >
      <span
        aria-hidden="true"
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] ${ICON_TONE_CLASSES[tone]}`}
      >
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={`block text-[15px] leading-snug [overflow-wrap:anywhere] ${
            muted
              ? 'font-medium text-muted group-hover:text-ink'
              : 'font-semibold text-ink'
          }`}
        >
          {label}
        </span>
        {meta ? (
          <span className="mt-0.5 block text-[13px] leading-snug italic text-muted [overflow-wrap:anywhere]">
            {meta}
          </span>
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
    const { icon, tone } = getEventIconAndTone(event.kind)
    const { title, meta } = splitEventLabel(
      event.kind,
      single.label,
      event.filedDisplay,
    )
    return (
      <li>
        <EventRowButton
          icon={icon}
          tone={tone}
          label={title}
          meta={meta}
          onClick={() => onSelectFiling(single.filingId, single.filingIndex)}
        />
      </li>
    )
  }

  return (
    <li>
      <div className="rounded-[6px] border border-line/70 bg-wash/45 px-2 py-2">
        <div className="flex items-center gap-2 px-1 pb-1.5 text-[13px] font-medium text-muted">
          <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Filed {event.filedDisplay} · Director change</span>
        </div>
        <ul className="space-y-0.5">
          {event.items.map((item) => {
            const isLeft = item.label.toLowerCase().includes(' left')
            return (
              <li key={`${item.filingId}-${item.filingIndex}`}>
                <EventRowButton
                  icon={isLeft ? UserMinus : UserPlus}
                  tone="neutral"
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
