export type PayFrequency = 'monthly' | 'fourWeekly' | 'weekly' | 'annually'

export type PensionArrangement = 'salarySacrifice' | 'netPay' | 'reliefAtSource'

export type StudentLoanPlan = 'none' | 'plan1' | 'plan2' | 'plan4' | 'plan5'

export const DEFAULT_TAX_CODE = '1257L'

export const PAY_FREQUENCY_OPTIONS: ReadonlyArray<{ value: PayFrequency; label: string }> = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'fourWeekly', label: 'Four-weekly' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'annually', label: 'Annual' },
]

export const PENSION_ARRANGEMENT_OPTIONS: ReadonlyArray<{
  value: PensionArrangement
  label: string
}> = [
  { value: 'salarySacrifice', label: 'Salary sacrifice' },
  { value: 'netPay', label: 'Net pay (deducted before tax)' },
  { value: 'reliefAtSource', label: 'Relief at source' },
]

export const STUDENT_LOAN_PLAN_OPTIONS: ReadonlyArray<{ value: StudentLoanPlan; label: string }> =
  [
    { value: 'none', label: 'No undergraduate loan' },
    { value: 'plan1', label: 'Plan 1' },
    { value: 'plan2', label: 'Plan 2' },
    { value: 'plan4', label: 'Plan 4 (Scotland)' },
    { value: 'plan5', label: 'Plan 5' },
  ]