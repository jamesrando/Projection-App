import { PAY_FREQUENCY_OPTIONS, STUDENT_LOAN_PLAN_OPTIONS } from '@/features/salary/payeTypes'
import type { TakeHomeFormState } from './takeHomeForm'

export function advancedPayDetailsSummary(values: TakeHomeFormState): string {
  const taxCode = values.taxCode.trim() || '1257L'
  const frequency =
    PAY_FREQUENCY_OPTIONS.find((option) => option.value === values.payFrequency)?.label ?? 'Monthly'

  const pension =
    values.pensionContributionPercent !== null && values.pensionContributionPercent > 0
      ? `Pension ${values.pensionContributionPercent}%`
      : 'No pension'

  const loanOption = STUDENT_LOAN_PLAN_OPTIONS.find((option) => option.value === values.studentLoanPlan)
  const loan =
    values.studentLoanPlan === 'none'
      ? 'No undergrad loan'
      : (loanOption?.label ?? 'Student loan')

  const postgrad = values.hasPostgraduateLoan ? ' · Postgrad loan' : ''

  return `${taxCode} · ${frequency} · ${pension} · ${loan}${postgrad}`
}
