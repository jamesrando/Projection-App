import { describe, expect, it } from 'vitest'
import { advancedPayDetailsSummary } from './payDetailsSummary'
import { emptyTakeHomeForm } from './takeHomeForm'

describe('advancedPayDetailsSummary', () => {
  it('summarises tax, pay frequency, pension, and loans', () => {
    const form = {
      ...emptyTakeHomeForm(),
      taxCode: '1257L',
      payFrequency: 'monthly' as const,
      pensionContributionPercent: 5,
      studentLoanPlan: 'plan2' as const,
      hasPostgraduateLoan: true,
    }

    const summary = advancedPayDetailsSummary(form)

    expect(summary).toContain('1257L')
    expect(summary).toContain('Monthly')
    expect(summary).toContain('Pension 5%')
    expect(summary).toContain('Plan 2')
    expect(summary).toContain('Postgrad loan')
  })
})
