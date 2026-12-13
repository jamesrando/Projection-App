import { useMemo } from 'react'
import { PAY_FREQUENCY_OPTIONS } from '@/features/salary/payeTypes'
import { budgetPercentsValid, splitNetIncome } from '../budgetSplit'
import type { TakeHomeFormState } from '../takeHomeForm'
import type { TakeHomeResult } from '../types'
import { BudgetSplitBar } from './BudgetSplitBar'
import { BudgetSplitEditor } from './BudgetSplitEditor'
import { TakeHomePayslip } from './TakeHomePayslip'

function formatPayFrequency(value: TakeHomeResult['payFrequency']): string {
  return PAY_FREQUENCY_OPTIONS.find((option) => option.value === value)?.label ?? value
}

interface TakeHomeResultsProps {
  result: TakeHomeResult
  budgetSplit: TakeHomeFormState['budgetSplit']
  budgetEditorDisabled?: boolean
  onBudgetSplitChange: (field: keyof TakeHomeFormState['budgetSplit'], value: number | null) => void
}

export function TakeHomeResults({
  result,
  budgetSplit,
  budgetEditorDisabled = false,
  onBudgetSplitChange,
}: TakeHomeResultsProps) {
  const payFrequencyLabel = formatPayFrequency(result.payFrequency)
  const payslipMeta = `${result.taxYear} · tax code ${result.taxCodeUsed} · ${payFrequencyLabel.toLowerCase()} pay`

  const budgetPercents = budgetPercentsValid(budgetSplit) ? budgetSplit : null
  const budgetSplitAmounts = useMemo(() => {
    if (budgetPercents === null) {
      return null
    }

    return splitNetIncome(result.netAnnual, budgetPercents)
  }, [budgetPercents, result.netAnnual])

  return (
    <div className="take-home-results__body">
      <div className="take-home-results__split">
        <TakeHomePayslip result={result} meta={payslipMeta} />

        <section className="take-home-budget-card" aria-labelledby="take-home-budget-title">
          <header className="take-home-budget-card__header">
            <h3 id="take-home-budget-title" className="take-home-budget-card__title">
              Allocate your net pay
            </h3>
            <p className="take-home-budget-card__description">
              Adjust needs, wants, and savings — monthly amounts update below.
            </p>
          </header>
          <BudgetSplitEditor
            values={budgetSplit}
            disabled={budgetEditorDisabled}
            onChange={onBudgetSplitChange}
          />
          {budgetSplitAmounts === null ? (
            <p className="budget-split-editor__note" role="status">
              Percentages must total 100% to show monthly amounts.
            </p>
          ) : (
            <BudgetSplitBar split={budgetSplitAmounts} amountPeriod="monthly" />
          )}
        </section>
      </div>

      <p className="salary-disclaimer take-home-results__disclaimer">
        Estimate only. England, Wales, and Northern Ireland {result.taxYear} rates. Excludes
        Scotland, K-codes, benefits in kind, and multiple employments.
      </p>
    </div>
  )
}