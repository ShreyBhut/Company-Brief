import {
  financialYearFromDate,
  parseCalendarDate,
  parseFinancialYear,
} from './dates.ts'
import {
  BaseFilingSchema,
  TopLevelFilingsSchema,
  formatZodIssues,
  parseFormSpecificFiling,
} from './schema.ts'
import type {
  InvalidFiling,
  ParsedFiling,
  ParseResult,
  RawRecord,
} from './types.ts'

function asRawRecord(item: unknown): RawRecord | null {
  if (typeof item !== 'object' || item === null || Array.isArray(item)) {
    return null
  }
  return item as RawRecord
}

function extractRawMeta(raw: RawRecord): { id?: string; form?: string } {
  const id =
    typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : undefined
  const form =
    typeof raw.form === 'string' && raw.form.trim()
      ? raw.form.trim()
      : undefined
  return { id, form }
}

function parseSingleFiling(
  item: unknown,
  index: number,
): { filing: ParsedFiling } | { invalid: InvalidFiling } {
  const raw = asRawRecord(item)
  if (!raw) {
    return {
      invalid: {
        index,
        reason: 'Filing entry is not a JSON object',
        raw: item,
      },
    }
  }

  const meta = extractRawMeta(raw)
  const baseResult = BaseFilingSchema.safeParse(raw)
  if (!baseResult.success) {
    return {
      invalid: {
        index,
        ...meta,
        reason: formatZodIssues(baseResult.error),
        raw,
      },
    }
  }

  const { id, form, filed: filedRaw, financial_year: rawFy } = baseResult.data
  const parsedDate = parseCalendarDate(filedRaw)
  if (!parsedDate) {
    return {
      invalid: {
        index,
        id,
        form,
        reason: `Invalid filed date "${filedRaw}" (expected YYYY-MM-DD or DD/MM/YYYY)`,
        raw,
      },
    }
  }

  let financialYear: string | null = null
  if (rawFy !== null) {
    const parsedFy = parseFinancialYear(rawFy)
    if (!parsedFy) {
      return {
        invalid: {
          index,
          id,
          form,
          reason: `Invalid financial_year "${rawFy}" (expected YYYY-YY)`,
          raw,
        },
      }
    }
    financialYear = parsedFy.fy
  }

  const outcome = parseFormSpecificFiling({
    index,
    id,
    form,
    filed: parsedDate.iso,
    filedRaw: typeof raw.filed === 'string' ? raw.filed : filedRaw,
    dateFormat: parsedDate.format,
    financialYear,
    effectiveFinancialYear: financialYearFromDate(parsedDate.iso),
    raw,
  })

  if ('reason' in outcome) {
    return { invalid: { index, id, form, reason: outcome.reason, raw } }
  }
  return outcome
}

export function parseFilings(rawText: string): ParseResult {
  if (rawText.trim().length === 0) {
    return {
      ok: false,
      error: { kind: 'empty', message: 'This file is empty' },
    }
  }

  let decoded: unknown
  try {
    decoded = JSON.parse(rawText)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid JSON'
    return {
      ok: false,
      error: { kind: 'invalid_json', message },
    }
  }

  const top = TopLevelFilingsSchema.safeParse(decoded)
  if (!top.success) {
    return {
      ok: false,
      error: {
        kind: 'invalid_shape',
        message: formatZodIssues(top.error),
      },
    }
  }

  const filings: ParsedFiling[] = []
  const invalidFilings: InvalidFiling[] = []

  top.data.filings.forEach((item, index) => {
    const outcome = parseSingleFiling(item, index)
    if ('filing' in outcome) {
      filings.push(outcome.filing)
    } else {
      invalidFilings.push(outcome.invalid)
    }
  })

  return {
    ok: true,
    company: top.data.company,
    note: top.data.note,
    totalRecords: top.data.filings.length,
    filings,
    invalidFilings,
  }
}
