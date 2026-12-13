import { useCallback, useState } from 'react'
import type { PayFrequency, PensionArrangement, StudentLoanPlan } from '@/features/salary/payeTypes'
import { loadTakeHomeForm, saveTakeHomeForm, type TakeHomeFormState } from './takeHomeForm'

export function useTakeHomeForm(prefillSalary: number | null) {
  const [form, setForm] = useState<TakeHomeFormState>(() => {
    const loaded = loadTakeHomeForm()
    if (loaded.annualSalary === null && prefillSalary !== null && prefillSalary > 0) {
      return { ...loaded, annualSalary: prefillSalary }
    }

    return loaded
  })

  const persist = useCallback((updater: (current: TakeHomeFormState) => TakeHomeFormState) => {
    setForm((current) => {
      const next = updater(current)
      saveTakeHomeForm(next)
      return next
    })
  }, [])

  const updateNumber = useCallback(
    (field: 'annualSalary' | 'pensionContributionPercent', value: number | null) => {
      persist((current) => ({ ...current, [field]: value }))
    },
    [persist],
  )

  const updateText = useCallback(
    (field: 'taxCode', value: string) => {
      persist((current) => ({ ...current, [field]: value }))
    },
    [persist],
  )

  const updateEnum = useCallback(
    (
      field: 'payFrequency' | 'pensionArrangement' | 'studentLoanPlan',
      value: PayFrequency | PensionArrangement | StudentLoanPlan,
    ) => {
      persist((current) => ({ ...current, [field]: value }))
    },
    [persist],
  )

  const updateBoolean = useCallback(
    (value: boolean) => {
      persist((current) => ({ ...current, hasPostgraduateLoan: value }))
    },
    [persist],
  )

  const updateBudgetSplit = useCallback(
    (field: keyof TakeHomeFormState['budgetSplit'], value: number | null) => {
      persist((current) => {
        const budgetSplit = {
          ...current.budgetSplit,
          [field]: value,
        }

        if (field !== 'savings' && value !== null) {
          const needs = field === 'needs' ? value : budgetSplit.needs
          const wants = field === 'wants' ? value : budgetSplit.wants
          if (needs !== null && wants !== null && needs >= 0 && wants >= 0) {
            const savings = Math.round((100 - needs - wants) * 100) / 100
            if (savings >= 0 && savings <= 100) {
              budgetSplit.savings = savings
            }
          }
        }

        return {
          ...current,
          budgetSplit,
        }
      })
    },
    [persist],
  )

  return {
    form,
    updateNumber,
    updateText,
    updateEnum,
    updateBoolean,
    updateBudgetSplit,
  }
}