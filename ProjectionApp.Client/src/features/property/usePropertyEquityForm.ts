import { useCallback, useState } from 'react'
import {
  loadPropertyEquityForm,
  savePropertyEquityForm,
  type PropertyEquityFormState,
} from './propertyForm'

export function usePropertyEquityForm() {
  const [form, setForm] = useState<PropertyEquityFormState>(() => loadPropertyEquityForm())

  const persist = useCallback((updater: (current: PropertyEquityFormState) => PropertyEquityFormState) => {
    setForm((current) => {
      const next = updater(current)
      savePropertyEquityForm(next)
      return next
    })
  }, [])

  const updateNumber = useCallback(
    (field: keyof PropertyEquityFormState, value: number | null) => {
      persist((current) => ({ ...current, [field]: value }))
    },
    [persist],
  )

  return {
    form,
    updateNumber,
  }
}
