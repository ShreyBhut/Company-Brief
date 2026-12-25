import { normalizeFilings } from './normalize.ts'
import { parseFilings } from './parse.ts'
import { buildStory, DEFAULT_VIEW, type CompanyStory } from './story.ts'
import type { ParseError, StoryView } from './types.ts'

export { DEFAULT_VIEW, buildStory } from './story.ts'
export type {
  CompanyStory,
  ProfitChange,
  RevenueChange,
  TimelineEvent,
  YearAccountsView,
  YearStoryRow,
} from './story.ts'
export { buildCleanedExport, formatCleanedExportJson } from './export.ts'
export { buildChartModel, computeNiceScale } from './charts.ts'
export type {
  ChartBarDatum,
  ChartScale,
  ChartScaleTick,
  ChartYearColumn,
  FinancialChartsModel,
} from './charts.ts'
export {
  compareFinancialYears,
  formatDisplayDate,
  formatMonthYear,
  parseFinancialYear,
} from './dates.ts'
export { formatPercent, formatRupees, formatSignedRupees } from './money.ts'
export { normalizeFilings } from './normalize.ts'
export {
  MAX_FILE_BYTES,
  checkFileSize,
  formatFileSize,
  parseFilings,
} from './parse.ts'
export { runChecks } from './checks/index.ts'
export type * from './types.ts'

export type AnalyzeResult =
  { ok: true; story: CompanyStory } | { ok: false; error: ParseError }

export function analyzeFilings(
  rawText: string,
  view: StoryView = DEFAULT_VIEW,
  today: string,
): AnalyzeResult {
  const parsed = parseFilings(rawText)
  if (!parsed.ok) return parsed

  const context = normalizeFilings(parsed)
  return {
    ok: true,
    story: buildStory(context, view, today),
  }
}
