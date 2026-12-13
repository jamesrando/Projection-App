import { formatCurrency } from '@/shared/lib/format/currency'
import type { SavingsGoalResult } from '../types'

export function formatHumanTimelineMonths(months: number): string {
  if (months < 12) {
    return months === 1 ? '1 month' : `${months} months`
  }

  const years = Math.floor(months / 12)
  const remainder = months % 12

  if (remainder === 0) {
    return years === 1 ? '1 year' : `${years} years`
  }

  const yearPart = years === 1 ? '1 year ' : `${years} years `
  const monthPart = remainder === 1 ? '1 month' : `${remainder} months`
  return `${yearPart}${monthPart}`.trim()
}

export function formatAboutYearsToGoal(months: number): string {
  if (months < 12) {
    return formatHumanTimelineMonths(months)
  }

  const years = Math.round(months / 12)
  return years === 1 ? 'about 1 year' : `about ${years} years`
}

export function formatGoalReachHeadline(result: SavingsGoalResult): string {
  const target = formatCurrency(result.targetAmount)

  if (result.isGoalMet) {
    return `You've already reached ${target}`
  }

  if (!result.isReachable) {
    return `${target} may not be reachable in 100 years`
  }

  if (result.estimatedMonthsToGoal === null) {
    return `We can't estimate when you'll reach ${target} yet`
  }

  return `You'll reach ${target} in ${formatAboutYearsToGoal(result.estimatedMonthsToGoal)}`
}

export function formatGoalReachSubcopy(
  result: SavingsGoalResult,
  planLabel: 'current' | 'scenario' = 'current',
): string {
  if (result.isGoalMet) {
    return 'Your total balance is already at or above this target.'
  }

  if (!result.isReachable) {
    return 'Try raising monthly contributions or your expected investment return.'
  }

  if (result.estimatedMonthsToGoal === null) {
    return 'Add interest rates, monthly contributions, or salary so we can project a timeline.'
  }

  const horizon = formatHumanTimelineMonths(result.estimatedMonthsToGoal)
  if (planLabel === 'scenario') {
    return `${horizon} from now with these scenario settings.`
  }

  return `${horizon} from now, on your current plan.`
}

export function formatProjectionAssumptionsCaption(result: SavingsGoalResult): string {
  const contrib = formatCurrency(result.effectiveMonthlyContributions, true)
  const investmentRate =
    result.investmentInterestRate !== null ? `${result.investmentInterestRate}%` : '—'
  const savingsRate =
    result.savingsInterestRate !== null ? `${result.savingsInterestRate}%` : '—'

  const base = `${contrib}/mo into investments at ${investmentRate}, cash savings at ${savingsRate}.`

  if (result.contributionsInferredFromSalary) {
    return `${base} Contributions estimated from your salary (50/30/20 rule).`
  }

  return base
}

export function chartYearTicks(maxMonth: number): number[] {
  if (maxMonth <= 24) {
    return []
  }

  const ticks: number[] = [0]
  for (let month = 12; month < maxMonth; month += 12) {
    ticks.push(month)
  }

  if (ticks[ticks.length - 1] !== maxMonth) {
    ticks.push(maxMonth)
  }

  return ticks
}