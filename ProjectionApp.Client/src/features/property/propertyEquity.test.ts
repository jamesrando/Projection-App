import { describe, expect, it } from 'vitest'
import { buildPropertyEquityRequest } from './buildPropertyEquityRequest'
import { canCalculatePropertyEquity, ownershipShareOfValue } from './propertyEquity'
import type { PropertyEquityResult } from './types'

function result(partial: Partial<PropertyEquityResult>): PropertyEquityResult {
  return {
    currentValue: 350_000,
    outstandingMortgage: 210_000,
    equity: 140_000,
    loanToValuePercent: 60,
    ownershipPercent: 40,
    isNegativeEquity: false,
    purchasePrice: null,
    deposit: null,
    extraInvested: null,
    totalCashInvested: null,
    equityVersusCashInvested: null,
    valueChangeSincePurchase: null,
    ...partial,
  }
}

describe('canCalculatePropertyEquity', () => {
  it('requires a positive value and a non-negative mortgage', () => {
    expect(canCalculatePropertyEquity({ currentValue: null, outstandingMortgage: 0 })).toBe(false)
    expect(canCalculatePropertyEquity({ currentValue: 0, outstandingMortgage: 0 })).toBe(false)
    expect(canCalculatePropertyEquity({ currentValue: 250_000, outstandingMortgage: null })).toBe(
      false,
    )
    expect(canCalculatePropertyEquity({ currentValue: 250_000, outstandingMortgage: 0 })).toBe(true)
  })
})

describe('buildPropertyEquityRequest', () => {
  it('returns null until value and mortgage are set', () => {
    expect(
      buildPropertyEquityRequest({
        currentValue: null,
        outstandingMortgage: 0,
        purchasePrice: null,
        deposit: null,
        extraInvested: null,
      }),
    ).toBeNull()
  })

  it('sends optional cash-in fields through to the API', () => {
    expect(
      buildPropertyEquityRequest({
        currentValue: 350_000,
        outstandingMortgage: 210_000,
        purchasePrice: 300_000,
        deposit: 50_000,
        extraInvested: 10_000,
      }),
    ).toEqual({
      currentValue: 350_000,
      outstandingMortgage: 210_000,
      purchasePrice: 300_000,
      deposit: 50_000,
      extraInvested: 10_000,
    })
  })
})

describe('ownershipShareOfValue', () => {
  it('uses ownership percent for the equity bar', () => {
    expect(ownershipShareOfValue(result({ ownershipPercent: 40 }))).toEqual({
      equityShare: 40,
      mortgageShare: 60,
    })
  })

  it('fills the bar with the mortgage when equity is negative', () => {
    expect(
      ownershipShareOfValue(
        result({
          currentValue: 180_000,
          outstandingMortgage: 200_000,
          equity: -20_000,
          loanToValuePercent: 111.1,
          ownershipPercent: 0,
          isNegativeEquity: true,
        }),
      ),
    ).toEqual({ equityShare: 0, mortgageShare: 100 })
  })
})
