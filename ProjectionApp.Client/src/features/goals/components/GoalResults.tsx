import type { ReactNode } from 'react'
import { formatCurrency } from '@/shared/lib/format/currency'
import { sharePercentOfTotal } from '@/shared/lib/format/share'
import { InvestmentsSavingsSplit } from '@/shared/ui/InvestmentsSavingsSplit'
import type { GoalBreakdown, SavingsGoalResult } from '../types'
import {
  formatGoalReachHeadline,
  formatGoalReachSubcopy,
  formatHumanTimelineMonths,
  formatProjectionAssumptionsCaption,
} from '../lib/goalTimelineCopy'
import { formatMonthsDelta } from '../useWhatIfAnalysis'
import { GoalInvestmentProjectionDisclosure } from './GoalInvestmentProjectionDisclosure'
import { GoalTimelineChart } from './GoalTimelineChart'

function hasSimulatedBreakdown(breakdown: GoalBreakdown): boolean {
  return breakdown.projectedInvestments !== null && breakdown.projectedCashSavings !== null
}

interface GrowthEquationProps {
  starting: number
  contributions: number
  totalInterest: number
  projectedTotal: number
  investmentInterest: number
  savingsInterest: number
  monthsToGoal: number
}

function GrowthEquation({
  starting,
  contributions,
  totalInterest,
  projectedTotal,
  investmentInterest,
  savingsInterest,
  monthsToGoal,
}: GrowthEquationProps) {
  return (
    <div className="goal-equation">
      <p className="goal-equation__line">
        <span className="goal-equation__term">
          <strong>{formatCurrency(starting)}</strong> starting
        </span>
        <span className="goal-equation__operator" aria-hidden="true">
          +
        </span>
        <span className="goal-equation__term">
          <strong>{formatCurrency(contributions)}</strong> contributions
        </span>
        <span className="goal-equation__operator" aria-hidden="true">
          +
        </span>
        <span className="goal-equation__term">
          <strong>{formatCurrency(totalInterest)}</strong> interest
        </span>
        <span className="goal-equation__operator" aria-hidden="true">
          =
        </span>
        <span className="goal-equation__term goal-equation__term--total">
          <strong>{formatCurrency(projectedTotal)}</strong>
        </span>
      </p>
      {totalInterest > 0 && (
        <p className="goal-equation__detail">
          Over {formatHumanTimelineMonths(monthsToGoal)}, interest includes{' '}
          {formatCurrency(investmentInterest)} from investments and {formatCurrency(savingsInterest)}{' '}
          from cash savings.
        </p>
      )}
    </div>
  )
}

function GoalPanel({
  title,
  description,
  children,
  className = '',
}: {
  title: string
  description?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`goal-panel ${className}`.trim()}>
      <header className="goal-panel__header">
        <h3 className="goal-panel__title">{title}</h3>
        {description && <p className="goal-panel__description">{description}</p>}
      </header>
      <div className="goal-panel__body">{children}</div>
    </section>
  )
}

interface GoalResultsProps {
  result: SavingsGoalResult
  compareBaseline?: SavingsGoalResult | null
  whatIfSlot?: ReactNode
  onResetScenario?: () => void
}

export function GoalResults({
  result,
  compareBaseline,
  whatIfSlot,
  onResetScenario,
}: GoalResultsProps) {
  const { breakdown } = result
  const simulatedBreakdownAvailable = hasSimulatedBreakdown(breakdown)
  const targetLabel = formatCurrency(result.targetAmount)
  const viewingScenario = Boolean(compareBaseline)
  const monthsDelta =
    compareBaseline && !compareBaseline.isGoalMet
      ? formatMonthsDelta(compareBaseline.estimatedMonthsToGoal, result.estimatedMonthsToGoal)
      : null
  const baselineSeries =
    compareBaseline?.monthlySeries && compareBaseline.monthlySeries.length > 1
      ? compareBaseline.monthlySeries
      : undefined
  const projectedTotal =
    simulatedBreakdownAvailable &&
    breakdown.projectedInvestments !== null &&
    breakdown.projectedCashSavings !== null
      ? breakdown.projectedInvestments + breakdown.projectedCashSavings
      : 0

  const headline = formatGoalReachHeadline(result)
  const subcopy = formatGoalReachSubcopy(result, viewingScenario ? 'scenario' : 'current')
  const assumptionsCaption = formatProjectionAssumptionsCaption(result)

  return (
    <div className="goal-results-stack">
      <section className="goal-hero" aria-label="Goal summary">
        {viewingScenario && (
          <div className="goal-scenario-banner" role="status">
            <p className="goal-scenario-banner__text">
              Viewing a scenario
              {monthsDelta ? ` — ${monthsDelta} than your current plan` : ' with adjusted assumptions'}
            </p>
            {onResetScenario && (
              <button type="button" className="goal-scenario-banner__reset" onClick={onResetScenario}>
                Reset
              </button>
            )}
          </div>
        )}

        <div className="goal-hero__top">
          <div className="goal-hero__copy">
            <p className="goal-hero__eyebrow">Goal target {targetLabel}</p>
            <h2 className="goal-hero__headline">{headline}</h2>
            <p className="goal-hero__subcopy">{subcopy}</p>
          </div>
          {!result.isGoalMet && result.isReachable && result.estimatedMonthsToGoal !== null && (
            <div className="goal-hero__aside">
              <span className="goal-hero__aside-label">Progress</span>
              <span className="goal-hero__aside-value">{result.progressPercent.toFixed(1)}%</span>
              <span className="goal-hero__aside-detail">
                {formatCurrency(result.remainingAmount)} left to go
              </span>
            </div>
          )}
        </div>

        <div
          className="goal-hero__progress"
          role="progressbar"
          aria-valuenow={result.progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={`${result.progressPercent.toFixed(1)}% toward ${targetLabel}`}
          aria-label={`Progress toward ${targetLabel} goal`}
        >
          <div className="goal-hero__progress-bar" style={{ width: `${result.progressPercent}%` }} />
        </div>

        <div className="goal-hero__range">
          <span>{formatCurrency(result.currentPosition)}</span>
          <span>{formatCurrency(result.targetAmount)}</span>
        </div>

        <p className="goal-hero__assumptions">{assumptionsCaption}</p>
      </section>

      {whatIfSlot}

      {result.monthlySeries && result.monthlySeries.length > 1 && (
        <GoalPanel
          title="Growth over time"
          description="Investments and cash savings, stacked, until the balance reaches your goal."
          className="goal-panel--wide"
        >
          <GoalTimelineChart
            monthlySeries={result.monthlySeries}
            targetAmount={result.targetAmount}
            currentPosition={result.currentPosition}
            estimatedMonthsToGoal={result.estimatedMonthsToGoal}
            isReachable={result.isReachable}
            baselineSeries={baselineSeries}
          />
        </GoalPanel>
      )}

      <div className="goal-panels">
        <GoalPanel title="Today" description="How your total balance is split now.">
          <InvestmentsSavingsSplit
            investments={breakdown.currentInvestments}
            savings={breakdown.currentCashSavings}
            investmentsShare={breakdown.investmentsSharePercent}
            savingsShare={breakdown.savingsSharePercent}
          />
        </GoalPanel>

        {simulatedBreakdownAvailable && (
          <GoalPanel
            title="At goal"
            description={`Projected split after ${formatHumanTimelineMonths(result.estimatedMonthsToGoal!)}.`}
          >
            <InvestmentsSavingsSplit
              investments={breakdown.projectedInvestments!}
              savings={breakdown.projectedCashSavings!}
              investmentsShare={sharePercentOfTotal(
                breakdown.projectedInvestments!,
                projectedTotal,
              )}
              savingsShare={sharePercentOfTotal(breakdown.projectedCashSavings!, projectedTotal)}
            />
            <div className="goal-panel__footer-stat">
              <span>Projected total</span>
              <strong>{formatCurrency(projectedTotal)}</strong>
            </div>
            {breakdown.investmentHoldingProjections &&
              breakdown.investmentHoldingProjections.length > 1 &&
              breakdown.projectedInvestments !== null && (
                <GoalInvestmentProjectionDisclosure
                  className="goal-panel__holding-breakdown"
                  projections={breakdown.investmentHoldingProjections}
                  projectedInvestmentsTotal={breakdown.projectedInvestments}
                />
              )}
          </GoalPanel>
        )}

        {simulatedBreakdownAvailable && (
          <GoalPanel
            title="How you get there"
            description={`Growth over ${formatHumanTimelineMonths(result.estimatedMonthsToGoal!)}.`}
            className="goal-panel--wide"
          >
            <GrowthEquation
              starting={result.currentPosition}
              contributions={breakdown.totalContributionsAdded ?? 0}
              totalInterest={breakdown.totalInterestEarned ?? 0}
              projectedTotal={projectedTotal}
              investmentInterest={breakdown.investmentInterestEarned ?? 0}
              savingsInterest={breakdown.savingsInterestEarned ?? 0}
              monthsToGoal={result.estimatedMonthsToGoal!}
            />
          </GoalPanel>
        )}
      </div>
    </div>
  )
}