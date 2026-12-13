import { apiFetch, parseApiError } from '@/shared/api/client'
import type { PropertyEquityResult } from './types'

export interface CalculatePropertyEquityRequest {
  currentValue: number
  outstandingMortgage: number
  purchasePrice?: number | null
  deposit?: number | null
  extraInvested?: number | null
}

export async function calculatePropertyEquity(
  request: CalculatePropertyEquityRequest,
): Promise<PropertyEquityResult> {
  const response = await apiFetch('/api/property-equity', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    throw new Error(await parseApiError(response, 'Failed to calculate property equity'))
  }

  return response.json() as Promise<PropertyEquityResult>
}
