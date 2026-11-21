import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useProfile } from '@/features/profile/useProfile'
import { formatCurrency } from '@/shared/lib/format/currency'
import { PageHeader } from '@/shared/ui/PageHeader'
import { calculateTakeHome } from './api'
import { buildTakeHomeRequest } from './buildTakeHomeRequest'
import { PayDetailsFields } from './components/PayDetailsFields'
import { TakeHomeResults } from './components/TakeHomeResults'
import { useTakeHomeForm } from './useTakeHomeForm'

export function TakeHomeScreen() {
  const { profile, loading: profileLoading } = useProfile()
  const { form, updateNumber, updateText, updateEnum, updateBoolean } = useTakeHomeForm(
    profile.annualSalary,
  )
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

  function handleCalculate() {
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
        subtitle="UK net pay after tax, NI, pension, and student loans — plus a simple 50/30/20 budget."
      />

      <div className="take-home__layout">
        <div className="take-home__panel take-home__panel--form">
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

          <div className="take-home__actions">
            <button
              type="button"
              className={`take-home__submit${loading ? ' take-home__submit--loading' : ''}`}
              disabled={fieldsDisabled || !canCalculate}
              onClick={() => void handleCalculate()}
            >
              {loading ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Calculating…
                </>
              ) : result ? (
                'Recalculate'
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
              <button type="button" className="app__retry" onClick={() => void handleCalculate()}>
                Try again
              </button>
            </div>
          )}

          {!error && !result && !loading && (
            <div className="take-home-placeholder">
              <p className="take-home-placeholder__eyebrow">Output</p>
              <h2 className="take-home-placeholder__title">Your estimate</h2>
              <p className="take-home-placeholder__text">
                Enter your gross salary and run the calculator. You will see monthly net pay,
                deductions, and a 50/30/20 budget split.
              </p>
            </div>
          )}

          {loading && !result && (
            <p className="take-home__status app__status">Calculating…</p>
          )}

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
              {loading && <p className="take-home__status app__status">Recalculating…</p>}
              <TakeHomeResults result={result} />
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