const STORAGE_KEY = 'projection-app.property-equity-form'

export interface PropertyEquityFormState {
  currentValue: number | null
  outstandingMortgage: number | null
  purchasePrice: number | null
  deposit: number | null
  extraInvested: number | null
}

export function emptyPropertyEquityForm(): PropertyEquityFormState {
  return {
    currentValue: null,
    outstandingMortgage: null,
    purchasePrice: null,
    deposit: null,
    extraInvested: null,
  }
}

export function loadPropertyEquityForm(): PropertyEquityFormState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return emptyPropertyEquityForm()
    }

    const parsed = JSON.parse(raw) as Partial<PropertyEquityFormState>
    const defaults = emptyPropertyEquityForm()
    return {
      ...defaults,
      ...parsed,
    }
  } catch {
    return emptyPropertyEquityForm()
  }
}

export function savePropertyEquityForm(form: PropertyEquityFormState): void {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(form))
}
