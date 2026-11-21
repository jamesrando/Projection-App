import type { CalculateTakeHomeRequest } from './api'
import type { TakeHomeFormState } from './takeHomeForm'

export function buildTakeHomeRequest(form: TakeHomeFormState): CalculateTakeHomeRequest | null {
  if (form.annualSalary === null || form.annualSalary <= 0) {
    return null
  }

  return {
    annualGrossSalary: form.annualSalary,
    taxCode: form.taxCode.trim() || undefined,
    payFrequency: form.payFrequency,
    pensionContributionPercent: form.pensionContributionPercent ?? undefined,
    pensionArrangement: form.pensionArrangement,
    studentLoanPlan: form.studentLoanPlan,
    hasPostgraduateLoan: form.hasPostgraduateLoan,
  }
}