export const MONEY_UNITS = ['rupees', 'lakhs', 'crores'] as const

export type MoneyUnit = (typeof MONEY_UNITS)[number]

export const MONEY_MULTIPLIERS: Record<MoneyUnit, number> = {
  rupees: 1,
  lakhs: 100_000,
  crores: 10_000_000,
}

export const MINUS_SIGN = '\u2212'

const INDIAN_NUMBER_FORMAT = new Intl.NumberFormat('en-IN')

export function isMoneyUnit(value: string): value is MoneyUnit {
  return value === 'rupees' || value === 'lakhs' || value === 'crores'
}

export function toWholeRupees(amount: number, unit: MoneyUnit): number {
  const scaled = Math.round(amount * MONEY_MULTIPLIERS[unit])
  return scaled === 0 ? 0 : scaled
}

function formatScaledUnit(absRupees: number, divisor: number): string {
  const scaledHundredths = Math.round((absRupees * 100) / divisor)
  const rounded = scaledHundredths / 100
  return Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(2).replace(/\.?0+$/, '')
}

export function formatAbsRupees(absRupees: number): string {
  const value = Math.abs(Math.round(absRupees))
  if (value >= MONEY_MULTIPLIERS.crores) {
    return `₹${formatScaledUnit(value, MONEY_MULTIPLIERS.crores)} Cr`
  }
  if (value >= MONEY_MULTIPLIERS.lakhs) {
    return `₹${formatScaledUnit(value, MONEY_MULTIPLIERS.lakhs)} L`
  }
  return `₹${INDIAN_NUMBER_FORMAT.format(value)}`
}

export function formatRupees(rupees: number): string {
  const rounded = Math.round(rupees)
  if (rounded < 0) {
    return `${MINUS_SIGN}${formatAbsRupees(rounded)}`
  }
  return formatAbsRupees(rounded)
}

export function formatSignedRupees(rupees: number): string {
  const rounded = Math.round(rupees)
  if (rounded > 0) return `+${formatAbsRupees(rounded)}`
  if (rounded < 0) return `${MINUS_SIGN}${formatAbsRupees(rounded)}`
  return '₹0'
}

function formatFixedTrimmed(absValue: number, decimals: number): string {
  const factor = 10 ** decimals
  const rounded = Math.round(absValue * factor) / factor
  return decimals === 0
    ? String(rounded)
    : rounded.toFixed(decimals).replace(/\.?0+$/, '')
}

export function formatPercent(value: number, decimals = 1): string {
  const factor = 10 ** decimals
  const roundedAbs = Math.round(Math.abs(value) * factor) / factor
  if (roundedAbs === 0) return '0%'
  const sign = value < 0 ? MINUS_SIGN : ''
  return `${sign}${formatFixedTrimmed(roundedAbs, decimals)}%`
}

export function formatSignedPercent(value: number, decimals = 0): string {
  const factor = 10 ** decimals
  const roundedAbs = Math.round(Math.abs(value) * factor) / factor
  if (roundedAbs === 0) return '0%'
  const sign = value < 0 ? MINUS_SIGN : '+'
  return `${sign}${formatFixedTrimmed(roundedAbs, decimals)}%`
}
