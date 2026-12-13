import { describe, expect, it } from 'vitest'
import { flowUnlocks, pathToStepId, redirectPathForStep } from './flowSteps'

describe('flowSteps', () => {
  it('maps routes to step ids', () => {
    expect(pathToStepId('/')).toBe('home')
    expect(pathToStepId('/finances')).toBe('finances')
    expect(pathToStepId('/calculator')).toBe('calculator')
    expect(pathToStepId('/results')).toBe('results')
    expect(pathToStepId('/projections')).toBe('results')
    expect(pathToStepId('/tools')).toBe('tools')
    expect(pathToStepId('/tools/take-home')).toBe('tools')
    expect(pathToStepId('/tools/property-equity')).toBe('tools')
    expect(pathToStepId('/salary')).toBe('tools')
  })

  it('keeps calculator and results locked until finances are established', () => {
    const locked = flowUnlocks({
      financesComplete: false,
      hasResults: true,
    })

    expect(locked.calculator).toBe(false)
    expect(locked.results).toBe(false)
    expect(locked.tools).toBe(true)

    const financesOnly = flowUnlocks({
      financesComplete: true,
      hasResults: false,
    })

    expect(financesOnly.calculator).toBe(true)
    expect(financesOnly.results).toBe(false)
    expect(financesOnly.tools).toBe(true)

    const ready = flowUnlocks({
      financesComplete: true,
      hasResults: true,
    })

    expect(ready.results).toBe(true)
    expect(ready.tools).toBe(true)
  })

  it('redirects locked steps to the nearest valid step', () => {
    expect(redirectPathForStep('calculator', false)).toBe('/finances')
    expect(redirectPathForStep('calculator', true)).toBe('/calculator')
    expect(redirectPathForStep('results', true)).toBe('/calculator')
  })
})
