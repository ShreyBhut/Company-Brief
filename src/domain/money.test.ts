import { describe, expect, it } from 'vitest'
import {
  formatPercent,
  formatRupees,
  formatSignedPercent,
  formatSignedRupees,
  isMoneyUnit,
  toWholeRupees,
} from './money.ts'

describe('isMoneyUnit', () => {
  it('accepts rupees, lakhs, and crores only', () => {
    expect(isMoneyUnit('rupees')).toBe(true)
    expect(isMoneyUnit('lakhs')).toBe(true)
    expect(isMoneyUnit('crores')).toBe(true)
    expect(isMoneyUnit('millions')).toBe(false)
    expect(isMoneyUnit('')).toBe(false)
  })
})

describe('toWholeRupees', () => {
  it('handles floating-point multiplication without precision drift', () => {
    // 1124.6 * 100000 === 112459999.99999999 in IEEE 754
    expect(toWholeRupees(1124.6, 'lakhs')).toBe(112_460_000)
    expect(toWholeRupees(6.38, 'crores')).toBe(63_800_000)
    expect(toWholeRupees(0.54, 'crores')).toBe(5_400_000)
    expect(toWholeRupees(-22.6, 'lakhs')).toBe(-2_260_000)
    expect(toWholeRupees(1840000, 'rupees')).toBe(1_840_000)
  })

  it('normalizes negative zero to positive zero', () => {
    expect(Object.is(toWholeRupees(-0, 'lakhs'), 0)).toBe(true)
    expect(Object.is(toWholeRupees(-0.0001, 'rupees'), 0)).toBe(true)
  })
})

describe('formatRupees', () => {
  it('formats crores with up to 2 decimals and drops trailing zeros', () => {
    expect(formatRupees(112_460_000)).toBe('₹11.25 Cr')
    expect(formatRupees(89_100_000)).toBe('₹8.91 Cr')
    expect(formatRupees(63_800_000)).toBe('₹6.38 Cr')
    expect(formatRupees(41_290_000)).toBe('₹4.13 Cr')
    expect(formatRupees(12_000_000)).toBe('₹1.2 Cr')
    expect(formatRupees(10_200_000)).toBe('₹1.02 Cr')
    expect(formatRupees(10_000_000)).toBe('₹1 Cr')
  })

  it('formats lakhs with up to 2 decimals and drops trailing zeros', () => {
    expect(formatRupees(1_840_000)).toBe('₹18.4 L')
    expect(formatRupees(9_640_000)).toBe('₹96.4 L')
    expect(formatRupees(5_400_000)).toBe('₹54 L')
    expect(formatRupees(4_500_000)).toBe('₹45 L')
    expect(formatRupees(100_000)).toBe('₹1 L')
  })

  it('formats amounts under 1 lakh using en-IN comma grouping', () => {
    expect(formatRupees(77_000)).toBe('₹77,000')
    expect(formatRupees(99_999)).toBe('₹99,999')
    expect(formatRupees(0)).toBe('₹0')
  })

  it('uses the Unicode minus sign before the rupee symbol for losses', () => {
    expect(formatRupees(-310_000)).toBe('−₹3.1 L')
    expect(formatRupees(-2_260_000)).toBe('−₹22.6 L')
    expect(formatRupees(-77_000)).toBe('−₹77,000')
    expect(formatRupees(-15_000_000)).toBe('−₹1.5 Cr')
  })
})

describe('formatSignedRupees and percentage helpers', () => {
  it('formats positive and negative deltas', () => {
    expect(formatSignedRupees(1_000_000)).toBe('+₹10 L')
    expect(formatSignedRupees(-170_000)).toBe('−₹1.7 L')
    expect(formatSignedRupees(0)).toBe('₹0')
  })

  it('formats margins and signed growth percentages', () => {
    expect(formatPercent(-16.847)).toBe('−16.8%')
    expect(formatPercent(8.51)).toBe('8.5%')
    expect(formatPercent(0)).toBe('0%')
    expect(formatSignedPercent(26.15, 0)).toBe('+26%')
    expect(formatSignedPercent(-11.4, 1)).toBe('−11.4%')
  })
})
