import type {
  CheckContext,
  Finding,
  FindingGroup,
  NormalizedContext,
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

export type CheckRule = (context: CheckContext) => Finding[]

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

export function runChecks(
  context: NormalizedContext,
  today: string,
): Finding[] {
  const checkContext: CheckContext = { ...context, today }
  const findings = CHECK_RULES.flatMap((rule) => rule(checkContext))
  return findings.sort((a, b) => GROUP_ORDER[a.group] - GROUP_ORDER[b.group])
}
