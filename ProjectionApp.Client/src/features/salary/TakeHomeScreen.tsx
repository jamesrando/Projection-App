import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useProfile } from '@/features/profile/useProfile'
import { formatCurrency } from '@/shared/lib/format/currency'
import { PageHeader } from '@/shared/ui/PageHeader'
import { calculateTakeHome } from './api'
import { buildTakeHomeRequest } from './buildTakeHomeRequest'
import { TakeHomeEmptyState } from './components/TakeHomeEmptyState'
import { PayDetailsFields } from './components/PayDetailsFields'
import { TakeHomeResults } from './components/TakeHomeResults'
import { useTakeHomeForm } from './useTakeHomeForm'

export function TakeHomeScreen() {
  const { profile, loading: profileLoading } = useProfile()
  const { form, updateNumber, updateText, updateEnum, updateBoolean, updateBudgetSplit } =
    useTakeHomeForm(profile.annualSalary)
  const [salaryError, setSalaryError] = useState<string | null>(null)
  const [pensionError, setPensionError] = useState<string | null>(null)
  const calculate = useMutation({
    mutationFn: calculateTakeHome,
  })

  const canCalculate =
    form.annualSalary !== null && form.annualSalary > 0 && !salaryError && !pensionError
  const loading = calculate.isPending
  const result = calculate.isError ? null : calculate.data ?? null
  const error =
    calculate.error instanceof Error
      ? calculate.error.message
      : calculate.error
        ? 'Something went wrong'
        : null
  const fieldsDisabled = loading || profileLoading

  function handleCalculateNow() {
    if (!canCalculate) {
      return
    }

    const request = buildTakeHomeRequest(form)
    if (!request) {
      return
    }

    calculate.mutate(request)
  }

  return (
    <div className="take-home">
      <PageHeader
        phase="Other tools"
        title="Take-home pay"
        subtitle="UK net pay after tax, NI, pension, and student loans — with a payslip-style breakdown and budget split."
      />

      <div className="take-home__layout">
        <div className="take-home__panel take-home__panel--form">
          <div className="take-home__panel-scroll">
            <PayDetailsFields
              values={form}
              disabled={fieldsDisabled}
              salaryError={salaryError}
              pensionError={pensionError}
              onSalaryChange={(value) => updateNumber('annualSalary', value)}
              onSalaryError={setSalaryError}
              onTaxCodeChange={(value) => updateText('taxCode', value)}
              onPayFrequencyChange={(value) => updateEnum('payFrequency', value)}
              onPensionPercentChange={(value) => updateNumber('pensionContributionPercent', value)}
              onPensionPercentError={setPensionError}
              onPensionArrangementChange={(value) => updateEnum('pensionArrangement', value)}
              onStudentLoanPlanChange={(value) => updateEnum('studentLoanPlan', value)}
              onHasPostgraduateLoanChange={updateBoolean}
            />
          </div>

          <div className="take-home__actions">
            <button
              type="button"
              className={`take-home__submit${loading ? ' take-home__submit--loading' : ''}`}
              disabled={fieldsDisabled || !canCalculate}
              onClick={() => handleCalculateNow()}
            >
              {loading ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Updating…
                </>
              ) : result ? (
                'Update'
              ) : (
                'Calculate take-home'
              )}
            </button>
            <p className="take-home__privacy">
              Saved in this tab only — not linked to Your finances.
            </p>
          </div>
        </div>

        <section
          className="take-home__panel take-home__panel--results"
          aria-label="Results"
          aria-live="polite"
        >
          {error && (
            <div className="take-home__error app__error" role="alert">
              <strong>Unable to calculate</strong>
              <p>{error}</p>
              <button type="button" className="app__retry" onClick={() => handleCalculateNow()}>
                Try again
              </button>
            </div>
          )}

          {!error && !result && !loading && <TakeHomeEmptyState />}

          {loading && !result && <p className="take-home__status app__status">Calculating…</p>}

          {result && (
            <div
              className={
                loading ? 'take-home-results take-home-results--loading' : 'take-home-results'
              }
            >
              <div className="take-home-results__hero" aria-hidden={loading}>
                <p className="take-home-results__hero-label">Estimated monthly net</p>
                <p className="take-home-results__hero-value">
                  {formatCurrency(result.netMonthly, true)}
                </p>
                <p className="take-home-results__hero-meta">
                  {formatCurrency(result.netAnnual)} per year · tax year {result.taxYear}
                </p>
              </div>
              {loading && <p className="take-home__status app__status">Updating…</p>}
              <TakeHomeResults
                result={result}
                budgetSplit={form.budgetSplit}
                budgetEditorDisabled={fieldsDisabled}
                onBudgetSplitChange={updateBudgetSplit}
              />
            </div>
          )}
        </section>
      </div>

      <footer className="flow-footer take-home__footer">
        <Link to="/tools" className="flow-footer__back">
          ← Back to other tools
        </Link>
      </footer>
    </div>
  )
}