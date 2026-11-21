import type { PayFrequency, PensionArrangement, StudentLoanPlan } from '@/features/salary/payeTypes'

export interface BudgetCategory {
  percent: number
  annual: number
  monthly: number
}

export interface BudgetSplit {
  needs: BudgetCategory
  wants: BudgetCategory
  savings: BudgetCategory
}

export interface TaxBreakdown {
  incomeTaxAnnual: number
  nationalInsuranceAnnual: number
  studentLoanAnnual: number
  pensionEmployeeAnnual: number
  totalDeductionsAnnual: number
  incomeTaxMonthly: number
  nationalInsuranceMonthly: number
  studentLoanMonthly: number
  pensionEmployeeMonthly: number
  totalDeductionsMonthly: number
}

export interface TakeHomeResult {
  annualGrossSalary: number
  taxBreakdown: TaxBreakdown
  netAnnual: number
  netMonthly: number
  budgetSplit: BudgetSplit
  taxYear: string
  taxCodeUsed: string
  payFrequency: PayFrequency
  pensionArrangementUsed: PensionArrangement
  studentLoanPlanUsed: StudentLoanPlan
  hasPostgraduateLoan: boolean
}