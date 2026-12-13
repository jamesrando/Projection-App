import { useId } from 'react'
import { PercentField } from '@/shared/ui/PercentField'
import { budgetPercentsTotal, budgetPercentsValid } from '../budgetSplit'
import type { TakeHomeFormState } from '../takeHomeForm'

interface BudgetSplitEditorProps {
  values: TakeHomeFormState['budgetSplit']
  disabled?: boolean
  onChange: (field: keyof TakeHomeFormState['budgetSplit'], value: number | null) => void
}

export function BudgetSplitEditor({ values, disabled = false, onChange }: BudgetSplitEditorProps) {
  const groupId = useId()
  const total = budgetPercentsTotal(values)
  const valid = budgetPercentsValid(values)
  const totalError =
    total !== null && total !== 100 ? `Must total 100% (now ${total}%).` : null

  return (
    <div className="budget-split-editor">
      <div className="budget-split-editor__head">
        <span className="budget-split-editor__head-label">Split (% of net)</span>
        {total !== null ? (
          <span
            className={`budget-split-editor__total${valid ? ' budget-split-editor__total--valid' : ''}`}
            role="status"
          >
            {valid ? '100%' : `${total}%`}
          </span>
        ) : null}
      </div>
      <div className="budget-split-editor__fields">
        <PercentField
          id={`${groupId}-needs`}
          label="Needs"
          hint="Essentials — rent, bills, groceries"
          value={values.needs}
          disabled={disabled}
          onChange={(value) => onChange('needs', value)}
        />
        <PercentField
          id={`${groupId}-wants`}
          label="Wants"
          hint="Discretionary — dining out, hobbies"
          value={values.wants}
          disabled={disabled}
          onChange={(value) => onChange('wants', value)}
        />
        <PercentField
          id={`${groupId}-savings`}
          label="Savings"
          hint="Emergency fund, investments, debt"
          value={values.savings}
          disabled={disabled}
          error={totalError}
          onChange={(value) => onChange('savings', value)}
        />
      </div>
      {!valid && total === null ? (
        <p className="budget-split-editor__note">Enter all three percentages.</p>
      ) : null}
    </div>
  )
}