import type { PropertyEquityResult } from './types'

const RESULT_KEY = 'projection-app.property-equity-result'

function readSession(key: string): string | null {
  try {
    return sessionStorage.getItem(key)
  } catch {
    return null
  }
}

function writeSession(key: string, value: string): void {
  try {
    sessionStorage.setItem(key, value)
  } catch {
    // Ignore quota / private-mode failures; the tool still works in this tab.
  }
}

export function savePropertyEquityResult(result: PropertyEquityResult): void {
  writeSession(RESULT_KEY, JSON.stringify(result))
}

export function loadPropertyEquityResult(): PropertyEquityResult | null {
  try {
    const raw = readSession(RESULT_KEY)
    if (!raw) {
      return null
    }

    const parsed = JSON.parse(raw) as Partial<PropertyEquityResult>
    if (typeof parsed.equity !== 'number' || !Number.isFinite(parsed.equity)) {
      return null
    }

    return parsed as PropertyEquityResult
  } catch {
    return null
  }
}

export function sessionPropertyEquityBalance(): number | null {
  const result = loadPropertyEquityResult()
  if (!result || result.isNegativeEquity || result.equity <= 0) {
    return null
  }

  return result.equity
}
