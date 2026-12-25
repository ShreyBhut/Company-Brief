import { z, type ZodError } from 'zod'
import { MONEY_UNITS, isMoneyUnit, toWholeRupees } from './money.ts'
import type { DateInputFormat } from './dates.ts'
import { describeRawValue, formatPlainZodIssues } from './plainErrors.ts'
import type { ParsedFiling, RawRecord } from './types.ts'

const nonEmptyString = z.string().trim().min(1)

export const TopLevelFilingsSchema = z.looseObject({
  note: z.string().trim().optional(),
  company: nonEmptyString,
  filings: z.array(z.unknown()),
})

export const BaseFilingSchema = z.looseObject({
  id: nonEmptyString,
  form: nonEmptyString,
  filed: nonEmptyString,
  financial_year: z.union([nonEmptyString, z.null()]),
})

const IncorporationSchema = z.looseObject({
  directors: z.array(nonEmptyString),
  capital_inr: z.number().nonnegative(),
})

const AccountsFiguresSchema = z.looseObject({
  unit: z.enum(MONEY_UNITS),
  revenue: z.number(),
  profit: z.number(),
  note: z.string().trim().optional(),
})

const AnnualReturnSchema = z.looseObject({
  financial_year: nonEmptyString,
  shareholders: z.number().int().nonnegative(),
})

const ShareAllotmentSchema = z.looseObject({
  shares: z.number().int().nonnegative(),
  raised_inr: z.number().nonnegative(),
})

const LoanSchema = z.looseObject({
  lender: nonEmptyString,
  amount_inr: z.number().nonnegative(),
})

const DirectorSchema = z.looseObject({
  name: nonEmptyString,
})

export type CommonFilingMeta = {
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

export function formatZodIssues(error: ZodError, form?: string): string {
  return formatPlainZodIssues(error, form)
}

function collectUnreadableAccountReasons(raw: RawRecord): string[] {
  const reasons: string[] = []
  if (typeof raw.unit !== 'string' || !isMoneyUnit(raw.unit.trim())) {
    reasons.push(
      raw.unit === undefined
        ? 'the unit is missing (expected rupees, lakhs, or crores)'
        : `the unit (${describeRawValue(raw.unit)}) is not recognised (expected rupees, lakhs, or crores)`,
    )
  }
  if (typeof raw.revenue !== 'number' || !Number.isFinite(raw.revenue)) {
    reasons.push(
      raw.revenue === undefined
        ? 'the revenue is missing'
        : `the revenue is not a number (${describeRawValue(raw.revenue)})`,
    )
  }
  if (typeof raw.profit !== 'number' || !Number.isFinite(raw.profit)) {
    reasons.push(
      raw.profit === undefined
        ? 'the profit is missing'
        : `the profit is not a number (${describeRawValue(raw.profit)})`,
    )
  }
  return reasons
}

function parseAccountsForm(
  common: CommonFilingMeta,
): { filing: ParsedFiling } | { reason: string } {
  if (!common.financialYear) {
    return { reason: 'Accounts filing must include a valid financial_year' }
  }
  const note =
    typeof common.raw.note === 'string' && common.raw.note.trim()
      ? common.raw.note.trim()
      : undefined
  const normalizedUnit =
    typeof common.raw.unit === 'string'
      ? common.raw.unit.trim()
      : common.raw.unit
  const parsed = AccountsFiguresSchema.safeParse({
    ...common.raw,
    unit: normalizedUnit,
  })
  if (parsed.success) {
    const { unit, revenue, profit } = parsed.data
    return {
      filing: {
        ...common,
        kind: 'accounts',
        form: 'Accounts',
        accountsStatus: 'valid',
        financialYear: common.financialYear,
        effectiveFinancialYear: common.financialYear,
        unit,
        revenue,
        profit,
        revenueRupees: toWholeRupees(revenue, unit),
        profitRupees: toWholeRupees(profit, unit),
        note,
      },
    }
  }
  const reasons = collectUnreadableAccountReasons(common.raw)
  return {
    filing: {
      ...common,
      kind: 'accounts',
      form: 'Accounts',
      accountsStatus: 'unreadable_figures',
      financialYear: common.financialYear,
      effectiveFinancialYear: common.financialYear,
      unreadableReasons:
        reasons.length > 0 ? reasons : [formatZodIssues(parsed.error)],
      rawUnit: common.raw.unit,
      rawRevenue: common.raw.revenue,
      rawProfit: common.raw.profit,
      note,
    },
  }
}

export function parseFormSpecificFiling(
  common: CommonFilingMeta,
): { filing: ParsedFiling } | { reason: string } {
  switch (common.form) {
    case 'Incorporation': {
      const p = IncorporationSchema.safeParse(common.raw)
      if (!p.success) return { reason: formatZodIssues(p.error) }
      return {
        filing: {
          ...common,
          kind: 'incorporation',
          form: 'Incorporation',
          directors: p.data.directors,
          capitalInr: Math.round(p.data.capital_inr),
        },
      }
    }
    case 'Accounts':
      return parseAccountsForm(common)
    case 'Annual return': {
      const p = AnnualReturnSchema.safeParse(common.raw)
      if (!common.financialYear) {
        return {
          reason: 'Annual return filing must include a valid financial_year',
        }
      }
      if (!p.success) return { reason: formatZodIssues(p.error) }
      return {
        filing: {
          ...common,
          kind: 'annual_return',
          form: 'Annual return',
          financialYear: common.financialYear,
          effectiveFinancialYear: common.financialYear,
          shareholders: p.data.shareholders,
        },
      }
    }
    case 'Share allotment': {
      const p = ShareAllotmentSchema.safeParse(common.raw)
      if (!p.success) return { reason: formatZodIssues(p.error) }
      return {
        filing: {
          ...common,
          kind: 'share_allotment',
          form: 'Share allotment',
          shares: p.data.shares,
          raisedInr: Math.round(p.data.raised_inr),
        },
      }
    }
    case 'Loan registered':
    case 'Loan repaid': {
      const p = LoanSchema.safeParse(common.raw)
      if (!p.success) return { reason: formatZodIssues(p.error, common.form) }
      return {
        filing: {
          ...common,
          kind:
            common.form === 'Loan registered'
              ? 'loan_registered'
              : 'loan_repaid',
          form: common.form,
          lender: p.data.lender,
          amountInr: Math.round(p.data.amount_inr),
        },
      }
    }
    case 'Director joined':
    case 'Director left': {
      const p = DirectorSchema.safeParse(common.raw)
      if (!p.success) return { reason: formatZodIssues(p.error) }
      return {
        filing: {
          ...common,
          kind:
            common.form === 'Director joined'
              ? 'director_joined'
              : 'director_left',
          form: common.form,
          name: p.data.name,
        },
      }
    }
    default:
      return { filing: { ...common, kind: 'other' } }
  }
}
