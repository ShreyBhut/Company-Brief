import type {
  CheckContext,
  Finding,
  FindingDraft,
  FindingGroup,
  NormalizedContext,
  StoryView,
} from '../types.ts'
import { checkDuplicateFilings } from './duplicate-filings.ts'
import { checkLateAccounts } from './late-accounts.ts'
import { checkLoanDates } from './loan-dates.ts'
import { checkMissingAccounts } from './missing-accounts.ts'
import { checkMissingAnnualReturns } from './missing-annual-returns.ts'
import { checkMixedDateFormats } from './mixed-date-formats.ts'
import { checkMixedUnits } from './mixed-units.ts'
import { checkPartFirstYear } from './part-first-year.ts'
import { checkRevisedAccounts } from './revised-accounts.ts'
import { checkSafetyRules } from './safety-checks.ts'
import { checkUnitMistake } from './unit-mistake.ts'
import { checkUnreadableAccounts } from './unreadable-accounts.ts'

export type CheckRule = (context: CheckContext) => FindingDraft[]

const CHECK_RULES: readonly CheckRule[] = [
  checkUnitMistake,
  checkLoanDates,
  checkMissingAccounts,
  checkMissingAnnualReturns,
  checkUnreadableAccounts,
  checkSafetyRules,
  checkDuplicateFilings,
  checkMixedDateFormats,
  checkMixedUnits,
  checkRevisedAccounts,
  checkLateAccounts,
  checkPartFirstYear,
]

const GROUP_ORDER: Record<FindingGroup, number> = {
  check: 0,
  handled: 1,
  context: 2,
}

function buildFindingId(draft: FindingDraft, usedIds: Set<string>): string {
  const fyPart =
    draft.financialYears.length > 0 ? draft.financialYears.join('-') : 'general'
  const base = `finding-${draft.kind}-${fyPart}`.replace(/[^a-zA-Z0-9_-]/g, '_')
  if (!usedIds.has(base)) {
    usedIds.add(base)
    return base
  }
  let suffix = 2
  while (usedIds.has(`${base}-${suffix}`)) {
    suffix += 1
  }
  const uniqueId = `${base}-${suffix}`
  usedIds.add(uniqueId)
  return uniqueId
}

export function runChecks(
  context: NormalizedContext,
  today: string,
  view: StoryView = 'likely',
): Finding[] {
  const checkContext: CheckContext = { ...context, today, view }
  const sortedDrafts = CHECK_RULES.flatMap((rule) => rule(checkContext)).sort(
    (a, b) => GROUP_ORDER[a.group] - GROUP_ORDER[b.group],
  )
  const usedIds = new Set<string>()
  return sortedDrafts.map((draft) => ({
    ...draft,
    id: buildFindingId(draft, usedIds),
  }))
}
