import type { CalculatePropertyEquityRequest } from './api'
import { canCalculatePropertyEquity } from './propertyEquity'
import type { PropertyEquityFormState } from './propertyForm'

export function buildPropertyEquityRequest(
  form: PropertyEquityFormState,
): CalculatePropertyEquityRequest | null {
  if (!canCalculatePropertyEquity(form)) {
    return null
  }

  return {
    currentValue: form.currentValue,
    outstandingMortgage: form.outstandingMortgage,
    purchasePrice: form.purchasePrice,
    deposit: form.deposit,
    extraInvested: form.extraInvested,
  }
}
