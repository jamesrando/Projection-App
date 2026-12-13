import {
  PAY_FREQUENCY_OPTIONS,
  PENSION_ARRANGEMENT_OPTIONS,
  STUDENT_LOAN_PLAN_OPTIONS,
  type PayFrequency,
  type PensionArrangement,
  type StudentLoanPlan,
} from '@/features/salary/payeTypes'
import { CurrencyField } from '@/shared/ui/CurrencyField'
import { PercentField } from '@/shared/ui/PercentField'
import { advancedPayDetailsSummary } from '../payDetailsSummary'
import type { TakeHomeFormState } from '../takeHomeForm'
import { TakeHomeDisclosure } from './TakeHomeDisclosure'

interface PayDetailsFieldsProps {
  values: TakeHomeFormState
  disabled?: boolean
  salaryError?: string | null
  pensionError?: string | null
  onSalaryChange: (value: number | null) => void
  onSalaryError: (message: string | null) => void
  onTaxCodeChange: (value: string) => void
  onPayFrequencyChange: (value: PayFrequency) => void
  onPensionPercentChange: (value: number | null) => void
  onPensionPercentError: (message: string | null) => void
  onPensionArrangementChange: (value: PensionArrangement) => void
  onStudentLoanPlanChange: (value: StudentLoanPlan) => void
  onHasPostgraduateLoanChange: (value: boolean) => void
}

function ProfileSelectField({
  id,
  label,
  hint,
  value,
  disabled,
  options,
  onChange,
}: {
  id: string
  label: string
  hint?: string
  value: string
  disabled?: boolean
  options: ReadonlyArray<{ value: string; label: string }>
  onChange: (value: string) => void
}) {
  return (
    <div className="take-home-field">
      <label className="profile-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="profile-field__input-wrap take-home-field__select-wrap">
        <select
          id={id}
          className="profile-field__input take-home-field__select"
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      {hint ? <p className="profile-field__hint">{hint}</p> : null}
    </div>
  )
}

function ProfileTextField({
  id,
  label,
  hint,
  value,
  disabled,
  onChange,
}: {
  id: string
  label: string
  hint?: string
  value: string
  disabled?: boolean
  onChange: (value: string) => void
}) {
  return (
    <div className="take-home-field">
      <label className="profile-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="profile-field__input-wrap">
        <input
          id={id}
          type="text"
          className="profile-field__input"
          value={value}
          disabled={disabled}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      {hint ? <p className="profile-field__hint">{hint}</p> : null}
    </div>
  )
}

export function PayDetailsFields({
  values,
  disabled = false,
  salaryError,
  pensionError,
  onSalaryChange,
  onSalaryError,
  onTaxCodeChange,
  onPayFrequencyChange,
  onPensionPercentChange,
  onPensionPercentError,
  onPensionArrangementChange,
  onStudentLoanPlanChange,
  onHasPostgraduateLoanChange,
}: PayDetailsFieldsProps) {
  const showPensionArrangement =
    values.pensionContributionPercent !== null && values.pensionContributionPercent > 0
  const advancedSummary = advancedPayDetailsSummary(values)

  return (
    <div className="take-home-form">
      <section className="take-home-form__section" aria-labelledby="take-home-section-pay">
        <header className="take-home-form__section-head">
          <p id="take-home-section-pay" className="take-home-form__eyebrow">
            Your pay
          </p>
        </header>
        <CurrencyField
          id="annualGrossSalary"
          label="Annual gross salary"
          hint="Before tax and other payroll deductions."
          value={values.annualSalary}
          disabled={disabled}
          error={salaryError}
          onChange={onSalaryChange}
          onError={onSalaryError}
        />
      </section>

      <TakeHomeDisclosure label="Tax, pension & loans" hint={advancedSummary} defaultOpen={false}>
        <section className="take-home-form__section take-home-form__section--nested">
          <header className="take-home-form__section-head">
            <p className="take-home-form__eyebrow">Tax &amp; NI</p>
          </header>
          <div className="take-home-form__grid take-home-form__grid--in-disclosure">
            <ProfileTextField
              id="taxCode"
              label="Tax code"
              hint="Usually 1257L, or 0T / BR."
              value={values.taxCode}
              disabled={disabled}
              onChange={onTaxCodeChange}
            />
            <ProfileSelectField
              id="payFrequency"
              label="Pay frequency"
              hint="Affects NI and student loan maths."
              value={values.payFrequency}
              disabled={disabled}
              options={PAY_FREQUENCY_OPTIONS}
              onChange={(value) => onPayFrequencyChange(value as PayFrequency)}
            />
          </div>
        </section>

        <section className="take-home-form__section take-home-form__section--nested">
          <header className="take-home-form__section-head">
            <p className="take-home-form__eyebrow">Pension &amp; student loan</p>
            <p className="take-home-form__section-lead">Leave pension blank if you do not contribute.</p>
          </header>
          <div className="take-home-form__grid take-home-form__grid--in-disclosure">
            <PercentField
              id="pensionContributionPercent"
              label="Pension (employee %)"
              hint="% of gross salary."
              value={values.pensionContributionPercent}
              disabled={disabled}
              error={pensionError}
              onChange={onPensionPercentChange}
              onError={onPensionPercentError}
            />
            {showPensionArrangement ? (
              <ProfileSelectField
                id="pensionArrangement"
                label="Pension arrangement"
                value={values.pensionArrangement}
                disabled={disabled}
                options={PENSION_ARRANGEMENT_OPTIONS}
                onChange={(value) => onPensionArrangementChange(value as PensionArrangement)}
              />
            ) : (
              <div className="take-home-form__grid-spacer" aria-hidden="true" />
            )}
          </div>
          <div className="take-home-form__grid take-home-form__grid--in-disclosure take-home-form__grid--loans">
            <ProfileSelectField
              id="studentLoanPlan"
              label="Undergraduate loan"
              value={values.studentLoanPlan}
              disabled={disabled}
              options={STUDENT_LOAN_PLAN_OPTIONS}
              onChange={(value) => onStudentLoanPlanChange(value as StudentLoanPlan)}
            />
            <label className="take-home-loan-toggle">
              <input
                type="checkbox"
                className="take-home-loan-toggle__input"
                checked={values.hasPostgraduateLoan}
                disabled={disabled}
                onChange={(event) => onHasPostgraduateLoanChange(event.target.checked)}
              />
              <span className="take-home-loan-toggle__card">
                <span className="take-home-loan-toggle__title">Postgraduate loan</span>
                <span className="take-home-loan-toggle__text">Also repay Plan 3 at 6%</span>
              </span>
            </label>
          </div>
        </section>
      </TakeHomeDisclosure>
    </div>
  )
}