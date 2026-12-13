import type { PropertyEquityResult } from './types'

export function canCalculatePropertyEquity(input: {
  currentValue: number | null
  outstandingMortgage: number | null
}): input is { currentValue: number; outstandingMortgage: number } {
  return (
    input.currentValue !== null &&
    input.currentValue > 0 &&
    input.outstandingMortgage !== null &&
    input.outstandingMortgage >= 0
  )
}

export function ownershipShareOfValue(result: PropertyEquityResult): {
  equityShare: number
  mortgageShare: number
} {
  if (result.isNegativeEquity || result.currentValue <= 0) {
    return { equityShare: 0, mortgageShare: 100 }
  }

  const equityShare = result.ownershipPercent
  const mortgageShare = Math.round((100 - equityShare) * 10) / 10

  return { equityShare, mortgageShare }
}
