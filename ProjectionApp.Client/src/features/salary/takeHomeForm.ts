import { DEFAULT_BUDGET_SPLIT } from '@/features/salary/budgetSplit'
import { DEFAULT_TAX_CODE } from '@/features/salary/payeTypes'
import type { PayFrequency, PensionArrangement, StudentLoanPlan } from '@/features/salary/payeTypes'

const STORAGE_KEY = 'projection-app.take-home-form'

export interface TakeHomeFormState {
  annualSalary: number | null
  taxCode: string
  payFrequency: PayFrequency
  pensionContributionPercent: number | null
  pensionArrangement: PensionArrangement
  studentLoanPlan: StudentLoanPlan
  hasPostgraduateLoan: boolean
  budgetSplit: {
    needs: number | null
    wants: number | null
    savings: number | null
  }
}

export function emptyTakeHomeForm(): TakeHomeFormState {
  return {
    annualSalary: null,
    taxCode: DEFAULT_TAX_CODE,
    payFrequency: 'monthly',
    pensionContributionPercent: null,
    pensionArrangement: 'salarySacrifice',
    studentLoanPlan: 'none',
    hasPostgraduateLoan: false,
    budgetSplit: {
      needs: DEFAULT_BUDGET_SPLIT.needs,
      wants: DEFAULT_BUDGET_SPLIT.wants,
      savings: DEFAULT_BUDGET_SPLIT.savings,
    },
  }
}

export function loadTakeHomeForm(): TakeHomeFormState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return emptyTakeHomeForm()
    }

    const parsed = JSON.parse(raw) as Partial<TakeHomeFormState> & {
      budgetSplitCustom?: TakeHomeFormState['budgetSplit']
    }
    const defaults = emptyTakeHomeForm()
    const storedSplit = parsed.budgetSplit ?? parsed.budgetSplitCustom
    return {
      ...defaults,
      ...parsed,
      taxCode: parsed.taxCode?.trim() || defaults.taxCode,
      budgetSplit: {
        ...defaults.budgetSplit,
        ...storedSplit,
      },
    }
  } catch {
    return emptyTakeHomeForm()
  }
}

export function saveTakeHomeForm(form: TakeHomeFormState): void {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(form))
}