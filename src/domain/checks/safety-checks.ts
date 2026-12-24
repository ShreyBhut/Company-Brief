import { formatDisplayDate, fyEndDate } from '../dates.ts'
import type {
  CheckContext,
  DirectorChangeFiling,
  FindingDraft,
} from '../types.ts'

function normalizePersonName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase()
}

function checkDirectorBoard(context: CheckContext): FindingDraft[] {
  const findings: FindingDraft[] = []
  const hasKnownStartingBoard = context.incorporation !== null
  const board = new Set<string>(
    context.incorporation
      ? context.incorporation.directors.map(normalizePersonName)
      : [],
  )

  const directorEvents = context.filings
    .filter(
      (f): f is DirectorChangeFiling =>
        f.kind === 'director_joined' || f.kind === 'director_left',
    )
    .sort((a, b) => {
      const dateCmp = a.filed.localeCompare(b.filed)
      if (dateCmp !== 0) return dateCmp
      const prioA = a.kind === 'director_left' ? 0 : 1
      const prioB = b.kind === 'director_left' ? 0 : 1
      return prioA - prioB || a.index - b.index
    })

  for (const event of directorEvents) {
    const key = normalizePersonName(event.name)
    if (event.kind === 'director_joined') {
      if (board.has(key)) {
        findings.push({
          kind: 'director_joined_twice',
          group: 'check',
          title: `Director ${event.name} joined while already on the board`,
          found: `${event.name} joined (${event.id}) on ${formatDisplayDate(event.filed)} while already recorded on the board.`,
          did: 'Kept the filing on the timeline and flagged the duplicate appointment.',
          verify: `Confirm whether an earlier resignation is missing or if ${event.id} refers to a different person.`,
          filingIds: [event.id],
          financialYears: [event.effectiveFinancialYear],
        })
      } else {
        board.add(key)
      }
    } else if (board.has(key)) {
      board.delete(key)
    } else if (hasKnownStartingBoard) {
      findings.push({
        kind: 'director_left_not_on_board',
        group: 'check',
        title: `Director ${event.name} left without being on the board`,
        found: `${event.name} left (${event.id}) on ${formatDisplayDate(event.filed)}, but is not recorded on the board in prior filings.`,
        did: 'Kept the resignation on the timeline and flagged the missing appointment.',
        verify: `Confirm whether an earlier appointment or incorporation entry for ${event.name} is missing.`,
        filingIds: [event.id],
        financialYears: [event.effectiveFinancialYear],
      })
    }
  }

  return findings
}

export function checkSafetyRules(context: CheckContext): FindingDraft[] {
  const findings: FindingDraft[] = []
  const incDate = context.incorporation?.filed ?? null

  for (const filing of context.filings) {
    if (incDate && filing.kind !== 'incorporation' && filing.filed < incDate) {
      findings.push({
        kind: 'filed_before_incorporation',
        group: 'check',
        title: `Filing dated before incorporation (${filing.id})`,
        found: `${filing.form} (${filing.id}) is dated ${formatDisplayDate(filing.filed)}, before incorporation on ${formatDisplayDate(incDate)}.`,
        did: 'Kept the filing as filed and flagged the date discrepancy.',
        verify: `Confirm the actual filing date for ${filing.id}.`,
        filingIds: [filing.id],
        financialYears: [filing.effectiveFinancialYear],
      })
    }

    if (filing.filed > context.today) {
      findings.push({
        kind: 'filed_in_future',
        group: 'check',
        title: `Filing dated in the future (${filing.id})`,
        found: `${filing.form} (${filing.id}) is dated ${formatDisplayDate(filing.filed)}, after ${formatDisplayDate(context.today)}.`,
        did: 'Kept the filing as filed and flagged the future date.',
        verify: `Check the date format and filing date on ${filing.id}.`,
        filingIds: [filing.id],
        financialYears: [filing.effectiveFinancialYear],
      })
    }

    if (
      filing.kind === 'accounts' &&
      filing.filed < fyEndDate(filing.financialYear)
    ) {
      findings.push({
        kind: 'accounts_before_year_end',
        group: 'check',
        title: `FY ${filing.financialYear} accounts dated before year end`,
        found: `Accounts (${filing.id}) for FY ${filing.financialYear} are dated ${formatDisplayDate(filing.filed)}, before ${formatDisplayDate(fyEndDate(filing.financialYear))}.`,
        did: 'Kept the accounts filing under its financial year and flagged the filing date.',
        verify: `Confirm the financial year and filing date on ${filing.id}.`,
        filingIds: [filing.id],
        financialYears: [filing.financialYear],
      })
    }
  }

  findings.push(...checkDirectorBoard(context))
  return findings
}
