import { describe, expect, it } from 'vitest'
import {
  formatAboutYearsToGoal,
  formatGoalReachHeadline,
  formatHumanTimelineMonths,
} from './goalTimelineCopy'

describe('formatHumanTimelineMonths', () => {
  it('formats short horizons in months', () => {
    expect(formatHumanTimelineMonths(1)).toBe('1 month')
    expect(formatHumanTimelineMonths(11)).toBe('11 months')
  })

  it('formats years and remainders without decimals', () => {
    expect(formatHumanTimelineMonths(60)).toBe('5 years')
    expect(formatHumanTimelineMonths(61)).toBe('5 years 1 month')
    expect(formatHumanTimelineMonths(13)).toBe('1 year 1 month')
  })
})

describe('formatAboutYearsToGoal', () => {
  it('rounds to friendly year labels', () => {
    expect(formatAboutYearsToGoal(61)).toBe('about 5 years')
    expect(formatAboutYearsToGoal(12)).toBe('about 1 year')
  })
})

describe('formatGoalReachHeadline', () => {
  it('leads with time to goal', () => {
    const headline = formatGoalReachHeadline({
      targetAmount: 100_000,
      isGoalMet: false,
      isReachable: true,
      estimatedMonthsToGoal: 61,
    } as Parameters<typeof formatGoalReachHeadline>[0])

    expect(headline).toBe("You'll reach £100,000 in about 5 years")
  })
})