import type { BudgetSplit } from './types'

export interface BudgetSplitPercents {
  needs: number
  wants: number
  savings: number
}

export const DEFAULT_BUDGET_SPLIT: BudgetSplitPercents = {
  needs: 50,
  wants: 30,
  savings: 20,
}

export type BudgetSplitFields = {
  needs: number | null
  wants: number | null
  savings: number | null
}

export function budgetPercentsValid(percents: BudgetSplitFields): percents is BudgetSplitPercents {
  const { needs, wants, savings } = percents
  if (needs === null || wants === null || savings === null) {
    return false
  }

  if (needs < 0 || wants < 0 || savings < 0) {
    return false
  }

  return Math.round((needs + wants + savings) * 100) / 100 === 100
}

function roundPence(value: number): number {
  return Math.round(value * 100) / 100
}

export function splitNetIncome(netAnnual: number, percents: BudgetSplitPercents): BudgetSplit {
  const needsAnnual = roundPence((netAnnual * percents.needs) / 100)
  const wantsAnnual = roundPence((netAnnual * percents.wants) / 100)
  const savingsAnnual = roundPence(netAnnual - needsAnnual - wantsAnnual)

  return {
    needs: {
      percent: percents.needs,
      annual: needsAnnual,
      monthly: roundPence(needsAnnual / 12),
    },
    wants: {
      percent: percents.wants,
      annual: wantsAnnual,
      monthly: roundPence(wantsAnnual / 12),
    },
    savings: {
      percent: percents.savings,
      annual: savingsAnnual,
      monthly: roundPence(savingsAnnual / 12),
    },
  }
}

export function budgetPercentsTotal(percents: BudgetSplitFields): number | null {
  const { needs, wants, savings } = percents
  if (needs === null || wants === null || savings === null) {
    return null
  }

  return Math.round((needs + wants + savings) * 100) / 100
}