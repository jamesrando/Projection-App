import type { PayFrequency, PensionArrangement, StudentLoanPlan } from '@/features/salary/payeTypes'
import { apiFetch, parseApiError } from '@/shared/api/client'
import type { TakeHomeResult } from './types'

export interface CalculateTakeHomeRequest {
  annualGrossSalary?: number
  taxCode?: string
  payFrequency?: PayFrequency
  pensionContributionPercent?: number
  pensionArrangement?: PensionArrangement
  studentLoanPlan?: StudentLoanPlan
  hasPostgraduateLoan?: boolean
}

export async function calculateTakeHome(
  request: CalculateTakeHomeRequest,
): Promise<TakeHomeResult> {
  const response = await apiFetch('/api/salary/take-home', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    throw new Error(await parseApiError(response, 'Failed to calculate take-home pay'))
  }

  return response.json() as Promise<TakeHomeResult>
}