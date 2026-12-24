import type { DateInputFormat } from './dates.ts'
import type { MoneyUnit } from './money.ts'

export type RawRecord = Readonly<Record<string, unknown>>

export type StoryView = 'likely' | 'filed'

export type KnownForm =
  | 'Incorporation'
  | 'Accounts'
  | 'Annual return'
  | 'Share allotment'
  | 'Loan registered'
  | 'Loan repaid'
  | 'Director joined'
  | 'Director left'

type BaseParsedFiling = {
  index: number
  id: string
  form: string
  filed: string
  filedRaw: string
  dateFormat: DateInputFormat
  financialYear: string | null
  effectiveFinancialYear: string
  raw: RawRecord
}

export type IncorporationFiling = BaseParsedFiling & {
  kind: 'incorporation'
  form: 'Incorporation'
  directors: string[]
  capitalInr: number
}

export type ValidAccountsFiling = BaseParsedFiling & {
  kind: 'accounts'
  form: 'Accounts'
  accountsStatus: 'valid'
  financialYear: string
  unit: MoneyUnit
  revenue: number
  profit: number
  revenueRupees: number
  profitRupees: number
  note?: string
}

export type UnreadableAccountsFiling = BaseParsedFiling & {
  kind: 'accounts'
  form: 'Accounts'
  accountsStatus: 'unreadable_figures'
  financialYear: string
  unreadableReasons: string[]
  rawUnit: unknown
  rawRevenue: unknown
  rawProfit: unknown
  note?: string
}

export type AccountsFiling = ValidAccountsFiling | UnreadableAccountsFiling

export type AnnualReturnFiling = BaseParsedFiling & {
  kind: 'annual_return'
  form: 'Annual return'
  financialYear: string
  shareholders: number
}

export type ShareAllotmentFiling = BaseParsedFiling & {
  kind: 'share_allotment'
  form: 'Share allotment'
  shares: number
  raisedInr: number
}

export type LoanFiling = BaseParsedFiling & {
  kind: 'loan_registered' | 'loan_repaid'
  form: 'Loan registered' | 'Loan repaid'
  lender: string
  amountInr: number
}

export type DirectorChangeFiling = BaseParsedFiling & {
  kind: 'director_joined' | 'director_left'
  form: 'Director joined' | 'Director left'
  name: string
}

export type OtherFiling = BaseParsedFiling & {
  kind: 'other'
}

export type ParsedFiling =
  | IncorporationFiling
  | AccountsFiling
  | AnnualReturnFiling
  | ShareAllotmentFiling
  | LoanFiling
  | DirectorChangeFiling
  | OtherFiling

export type InvalidFiling = {
  index: number
  id?: string
  form?: string
  reason: string
  raw: unknown
}

export type ParseError =
  | { kind: 'empty'; message: string }
  | { kind: 'invalid_json'; message: string }
  | { kind: 'invalid_shape'; message: string }
  | {
      kind: 'too_large'
      message: string
      byteLength: number
      limitBytes: number
    }

export type ParseSuccess = {
  ok: true
  company: string
  note?: string
  totalRecords: number
  filings: ParsedFiling[]
  invalidFilings: InvalidFiling[]
}

export type ParseFailure = {
  ok: false
  error: ParseError
}

export type ParseResult = ParseSuccess | ParseFailure

export type FindingGroup = 'check' | 'handled' | 'context'

export type Finding = {
  id: string
  kind: string
  group: FindingGroup
  title: string
  found: string
  did: string
  verify?: string
  filingIds: string[]
  financialYears: string[]
}

export type FindingDraft = Omit<Finding, 'id'>

export type DuplicateGroup = {
  id: string
  kept: ParsedFiling
  dropped: ParsedFiling[]
}

export type SameIdConflict = {
  id: string
  filings: ParsedFiling[]
}

export type AccountsYearSummary = {
  financialYear: string
  active: AccountsFiling
  all: AccountsFiling[]
  superseded: AccountsFiling[]
}

export type NormalizedContext = {
  company: string
  note?: string
  totalRecords: number
  filings: ParsedFiling[]
  invalidFilings: InvalidFiling[]
  duplicateGroups: DuplicateGroup[]
  sameIdConflicts: SameIdConflict[]
  dateFormatsSeen: DateInputFormat[]
  unitsSeen: MoneyUnit[]
  incorporation: IncorporationFiling | null
  accountsByYear: Map<string, AccountsYearSummary>
  accountsYears: string[]
  annualReturnsByYear: Map<string, AnnualReturnFiling[]>
  allFinancialYears: string[]
}

export type CheckContext = NormalizedContext & {
  today: string
  view?: StoryView
}
