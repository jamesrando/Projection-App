export interface PropertyEquityResult {
  currentValue: number
  outstandingMortgage: number
  equity: number
  loanToValuePercent: number
  ownershipPercent: number
  isNegativeEquity: boolean
  purchasePrice: number | null
  deposit: number | null
  extraInvested: number | null
  totalCashInvested: number | null
  equityVersusCashInvested: number | null
  valueChangeSincePurchase: number | null
}
