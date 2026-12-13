import { describe, expect, it } from 'vitest'
import { budgetPercentsValid, splitNetIncome } from './budgetSplit'

describe('splitNetIncome', () => {
  it('applies the 50/30/20 rule with pence rounding', () => {
    const split = splitNetIncome(39_520, { needs: 50, wants: 30, savings: 20 })

    expect(split.needs.percent).toBe(50)
    expect(split.needs.annual).toBe(19_760)
    expect(split.needs.monthly).toBe(1_646.67)

    expect(split.wants.percent).toBe(30)
    expect(split.wants.annual).toBe(11_856)
    expect(split.wants.monthly).toBe(988)

    expect(split.savings.percent).toBe(20)
    expect(split.savings.annual).toBe(7_904)
    expect(split.savings.monthly).toBe(658.67)
  })

  it('keeps category annual amounts summing to net annual', () => {
    const netAnnual = 39_520.12
    const split = splitNetIncome(netAnnual, { needs: 60, wants: 25, savings: 15 })

    const total = split.needs.annual + split.wants.annual + split.savings.annual
    expect(total).toBeCloseTo(netAnnual, 2)
  })
})

describe('budgetPercentsValid', () => {
  it('accepts percentages that sum to 100', () => {
    expect(budgetPercentsValid({ needs: 55, wants: 25, savings: 20 })).toBe(true)
  })

  it('rejects incomplete or invalid totals', () => {
    expect(budgetPercentsValid({ needs: 50, wants: 30, savings: null })).toBe(false)
    expect(budgetPercentsValid({ needs: 50, wants: 30, savings: 15 })).toBe(false)
    expect(budgetPercentsValid({ needs: -1, wants: 50, savings: 51 })).toBe(false)
  })
})