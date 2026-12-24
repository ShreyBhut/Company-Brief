import { formatRupees } from './money.ts'

export type ChartScaleTick = {
  valueRupees: number
  label: string
  offsetPct: number
  isZero: boolean
}

export type ChartScale = {
  minRupees: number
  maxRupees: number
  spanRupees: number
  zeroFromTopPct: number
  zeroFromLeftPct: number
  ticks: ChartScaleTick[]
}

function chooseNiceStep(rawSpan: number, targetSteps: number): number {
  if (rawSpan <= 0) return 100_000
  const roughStep = rawSpan / targetSteps
  const magnitude = 10 ** Math.floor(Math.log10(roughStep))
  const residual = roughStep / magnitude
  const niceMultipliers = [1, 2, 2.5, 5, 10]
  const multiplier =
    niceMultipliers.find((candidate) => candidate >= residual) ?? 10
  return Math.max(1, Math.round(multiplier * magnitude))
}

export function computeNiceScale(values: number[]): ChartScale {
  const finiteValues = values.filter((v) => Number.isFinite(v))
  const dataMin = finiteValues.length > 0 ? Math.min(0, ...finiteValues) : 0
  const dataMax = finiteValues.length > 0 ? Math.max(0, ...finiteValues) : 0

  if (dataMin === 0 && dataMax === 0) {
    return {
      minRupees: 0,
      maxRupees: 100_000,
      spanRupees: 100_000,
      zeroFromTopPct: 100,
      zeroFromLeftPct: 0,
      ticks: [
        { valueRupees: 0, label: '₹0', offsetPct: 0, isZero: true },
        {
          valueRupees: 100_000,
          label: formatRupees(100_000),
          offsetPct: 100,
          isZero: false,
        },
      ],
    }
  }

  const rawSpan = dataMax - dataMin
  const step = chooseNiceStep(rawSpan, 3)
  const minRupees = dataMin < 0 ? Math.floor(dataMin / step) * step : 0
  const maxRupees = dataMax > 0 ? Math.ceil(dataMax / step) * step : 0
  const spanRupees = maxRupees - minRupees

  const zeroFromLeftPct = ((0 - minRupees) / spanRupees) * 100
  const zeroFromTopPct = (maxRupees / spanRupees) * 100

  const ticks: ChartScaleTick[] = []
  for (let val = minRupees; val <= maxRupees + step * 0.001; val += step) {
    const roundedVal = Math.round(val)
    const offsetPct = ((roundedVal - minRupees) / spanRupees) * 100
    ticks.push({
      valueRupees: roundedVal,
      label: formatRupees(roundedVal),
      offsetPct,
      isZero: roundedVal === 0,
    })
  }

  if (!ticks.some((tick) => tick.isZero)) {
    ticks.push({
      valueRupees: 0,
      label: '₹0',
      offsetPct: zeroFromLeftPct,
      isZero: true,
    })
    ticks.sort((a, b) => a.valueRupees - b.valueRupees)
  }

  return {
    minRupees,
    maxRupees,
    spanRupees,
    zeroFromTopPct,
    zeroFromLeftPct,
    ticks,
  }
}
