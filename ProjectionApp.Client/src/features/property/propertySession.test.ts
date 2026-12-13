import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { loadPropertyEquityResult, savePropertyEquityResult, sessionPropertyEquityBalance } from './propertySession'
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

beforeEach(() => {
  const store = new Map<string, string>()
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value)
    },
    removeItem: (key: string) => {
      store.delete(key)
    },
    clear: () => {
      store.clear()
    },
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('sessionPropertyEquityBalance', () => {
  it('returns positive equity from the last tool result', () => {
    savePropertyEquityResult(result({ equity: 140_000 }))
    expect(sessionPropertyEquityBalance()).toBe(140_000)
  })

  it('ignores negative equity and missing results', () => {
    expect(sessionPropertyEquityBalance()).toBeNull()
    savePropertyEquityResult(result({ equity: -20_000, isNegativeEquity: true }))
    expect(sessionPropertyEquityBalance()).toBeNull()
  })
})

describe('loadPropertyEquityResult', () => {
  it('round-trips a saved result', () => {
    const saved = result({ equity: 70_000 })
    savePropertyEquityResult(saved)
    expect(loadPropertyEquityResult()?.equity).toBe(70_000)
  })
})
