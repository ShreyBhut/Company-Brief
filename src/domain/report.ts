import type { CompanyStory, YearStoryRow } from './story-types.ts'
import type { FindingGroup } from './types.ts'

const GROUP_LABELS: Record<FindingGroup, string> = {
  check: 'Please check',
  handled: 'Handled for you',
  context: 'Good to know',
}

function padRight(text: string, width: number): string {
  return text.length >= width ? text : text + ' '.repeat(width - text.length)
}

function formatYearLabel(row: YearStoryRow): string {
  const tags: string[] = []
  if (row.accounts?.isRevised) tags.push('revised')
  if (row.accounts?.isLikelyAdjusted) tags.push('likely')
  else if (row.accounts?.isFlaggedUnitMistake) tags.push('flagged')
  return tags.length > 0
    ? `${row.financialYear} (${tags.join(', ')})`
    : row.financialYear
}

function formatYearTable(years: YearStoryRow[]): string[] {
  if (years.length === 0) return ['No financial years on file.']

  const rows = years.map((row) => {
    const acc = row.accounts
    const revenue = !acc
      ? 'no accounts'
      : acc.isLikelyAdjusted && acc.filedRevenueDisplay
        ? `${acc.revenueDisplay} (filed ${acc.filedRevenueDisplay})`
        : acc.revenueDisplay
    const profit = !acc
      ? 'no accounts'
      : acc.isLikelyAdjusted && acc.filedProfitDisplay
        ? `${acc.profitDisplay} (filed ${acc.filedProfitDisplay})`
        : acc.profitDisplay
    const margin = acc?.marginDisplay ?? ''
    const events = row.events.map((e) => `${e.filedDisplay}: ${e.summary}`)
    return {
      fy: formatYearLabel(row),
      revenue,
      profit,
      margin,
      events: events.join('; '),
    }
  })

  const headers = {
    fy: 'FY',
    revenue: 'Revenue',
    profit: 'Profit',
    margin: 'Margin',
    events: 'Events',
  }

  const widths = {
    fy: Math.max(headers.fy.length, ...rows.map((r) => r.fy.length)),
    revenue: Math.max(
      headers.revenue.length,
      ...rows.map((r) => r.revenue.length),
    ),
    profit: Math.max(
      headers.profit.length,
      ...rows.map((r) => r.profit.length),
    ),
    margin: Math.max(
      headers.margin.length,
      ...rows.map((r) => r.margin.length),
    ),
  }

  const sep = (w: number): string => '-'.repeat(w)
  const formatLine = (r: {
    fy: string
    revenue: string
    profit: string
    margin: string
    events: string
  }): string =>
    `${padRight(r.fy, widths.fy)}  ${padRight(r.revenue, widths.revenue)}  ${padRight(r.profit, widths.profit)}  ${padRight(r.margin, widths.margin)}  ${r.events}`.trimEnd()

  return [
    formatLine(headers),
    `${sep(widths.fy)}  ${sep(widths.revenue)}  ${sep(widths.profit)}  ${sep(widths.margin)}  ------`,
    ...rows.map(formatLine),
  ]
}

export function formatStoryReport(story: CompanyStory): string {
  const lines: string[] = []
  lines.push(story.company)
  if (story.note) lines.push(`Note: ${story.note}`)

  const headerBits: string[] = []
  if (story.incorporatedDisplay) {
    headerBits.push(`Incorporated ${story.incorporatedDisplay}`)
  }
  if (story.latestAccountsFy) {
    headerBits.push(`Latest accounts: FY ${story.latestAccountsFy}`)
  }
  headerBits.push(
    `View: ${story.view} | Records: ${story.uniqueFilingsCount}/${story.totalRecords}`,
  )
  lines.push(headerBits.join(' | '))
  lines.push('')

  lines.push(story.storyHeadline)
  for (const sentence of story.storySentences) {
    lines.push(sentence)
  }
  lines.push('')

  lines.push(...formatYearTable(story.years))
  lines.push('')

  if (story.invalidFilings.length > 0) {
    lines.push(`Invalid records skipped (${story.invalidFilings.length}):`)
    for (const inv of story.invalidFilings) {
      const label =
        [inv.id, inv.form].filter(Boolean).join(' ') || `index ${inv.index}`
      lines.push(`- ${label}: ${inv.reason}`)
    }
    lines.push('')
  }

  lines.push(`Findings (${story.findings.length}):`)
  for (const [index, finding] of story.findings.entries()) {
    lines.push(`${index + 1}. [${GROUP_LABELS[finding.group]}]`)
    lines.push(`   Title: ${finding.title}`)
    lines.push(`   Found: ${finding.found}`)
    lines.push(`   Did: ${finding.did}`)
    if (finding.verify) {
      lines.push(`   Verify: ${finding.verify}`)
    }
  }

  return lines.join('\n')
}
