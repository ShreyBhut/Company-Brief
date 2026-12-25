import type { ZodError } from 'zod'

const FIELD_LABELS: Readonly<Record<string, string>> = {
  company: 'company name',
  filings: 'list of filings',
  id: 'filing ID',
  form: 'form name',
  filed: 'filing date',
  financial_year: 'financial year',
  directors: 'list of directors',
  capital_inr: 'share capital',
  unit: 'unit',
  revenue: 'revenue',
  profit: 'profit',
  shareholders: 'shareholder count',
  shares: 'number of shares',
  raised_inr: 'amount raised',
  lender: 'lender name',
  amount_inr: 'amount',
  name: 'director name',
}

function getFieldLabel(path: string, form?: string): string {
  if (
    (path === 'amount_inr' || path === 'lender') &&
    form?.startsWith('Loan')
  ) {
    return path === 'amount_inr' ? 'loan amount' : 'lender name'
  }
  return FIELD_LABELS[path] ?? path
}

function capitalize(text: string): string {
  if (!text) return text
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function describeRawValue(value: unknown): string {
  if (value === undefined) return 'missing'
  if (value === null) return 'empty'
  if (typeof value === 'number' && Number.isNaN(value)) {
    return 'not a valid number'
  }
  if (typeof value === 'string') return `"${value}"`
  return String(value)
}

function formatSingleIssue(
  path: string,
  code: string,
  message: string,
  form?: string,
): string {
  const label = getFieldLabel(path, form)
  const isMissing =
    /received undefined/i.test(message) ||
    (code === 'invalid_type' && message.includes('undefined'))

  if (isMissing) {
    return `The ${label} is missing`
  }
  if (code === 'too_small' && message.includes('string')) {
    return `The ${label} is blank`
  }
  if (code === 'too_small' && message.includes('number')) {
    return `The ${label} cannot be negative`
  }
  if (code === 'invalid_type') {
    if (path === 'filings' || path === 'directors') {
      return `The ${label} must be a list`
    }
    if (
      path === 'capital_inr' ||
      path === 'revenue' ||
      path === 'profit' ||
      path === 'shareholders' ||
      path === 'shares' ||
      path === 'raised_inr' ||
      path === 'amount_inr'
    ) {
      return `The ${label} must be a number`
    }
    return `The ${label} must be text`
  }
  return `The ${label} is not valid`
}

export function formatPlainZodIssues(error: ZodError, form?: string): string {
  const missingLabels: string[] = []
  const otherMessages: string[] = []

  for (const issue of error.issues) {
    const path = issue.path.join('.')
    if (!path) {
      otherMessages.push('The file must be a JSON object')
      continue
    }
    const isMissing =
      /received undefined/i.test(issue.message) ||
      (issue.code === 'invalid_type' && issue.message.includes('undefined'))
    if (isMissing) {
      missingLabels.push(getFieldLabel(path, form))
    } else {
      otherMessages.push(
        formatSingleIssue(path, issue.code, issue.message, form),
      )
    }
  }

  const sentences: string[] = []
  if (missingLabels.length === 1) {
    sentences.push(`The ${missingLabels[0]} is missing.`)
  } else if (missingLabels.length === 2) {
    sentences.push(
      `The ${missingLabels[0]} and ${missingLabels[1]} are missing.`,
    )
  } else if (missingLabels.length > 2) {
    const last = missingLabels[missingLabels.length - 1]
    sentences.push(
      `The ${missingLabels.slice(0, -1).join(', ')} and ${last} are missing.`,
    )
  }

  for (const msg of otherMessages) {
    sentences.push(msg.endsWith('.') ? msg : `${capitalize(msg)}.`)
  }

  return sentences.join(' ')
}
