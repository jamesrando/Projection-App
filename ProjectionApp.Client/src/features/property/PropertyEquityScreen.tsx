import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatCurrency } from '@/shared/lib/format/currency'
import { formatSharePercent } from '@/shared/lib/format/share'
import { PageHeader } from '@/shared/ui/PageHeader'
import { calculatePropertyEquity } from './api'
import { buildPropertyEquityRequest } from './buildPropertyEquityRequest'
import { savePropertyEquityResult } from './propertySession'
import { PropertyEquityEmptyState } from './components/PropertyEquityEmptyState'
import { PropertyEquityFields } from './components/PropertyEquityFields'
import { PropertyEquityResults } from './components/PropertyEquityResults'
import { usePropertyEquityForm } from './usePropertyEquityForm'

export function PropertyEquityScreen() {
  const { form, updateNumber } = usePropertyEquityForm()
  const [valueError, setValueError] = useState<string | null>(null)
  const [mortgageError, setMortgageError] = useState<string | null>(null)
  const [purchaseError, setPurchaseError] = useState<string | null>(null)
  const [depositError, setDepositError] = useState<string | null>(null)
  const [extraError, setExtraError] = useState<string | null>(null)

  const hasFieldErrors = Boolean(
    valueError || mortgageError || purchaseError || depositError || extraError,
  )
  const request = useMemo(
    () => (hasFieldErrors ? null : buildPropertyEquityRequest(form)),
    [form, hasFieldErrors],
  )

  const query = useQuery({
    queryKey: ['property-equity', request],
    queryFn: async () => {
      if (!request) {
        throw new Error('Property equity request is missing.')
      }

      const calculated = await calculatePropertyEquity(request)
      savePropertyEquityResult(calculated)
      return calculated
    },
    enabled: request !== null,
    placeholderData: keepPreviousData,
  })

  const loading = query.isFetching
  const result = request && !query.isError ? (query.data ?? null) : null
  const error =
    query.error instanceof Error
      ? query.error.message
      : query.error
        ? 'Something went wrong'
        : null

  const heroClassName = result?.isNegativeEquity
    ? 'take-home-results__hero take-home-results__hero--negative'
    : 'take-home-results__hero'

  return (
    <div className="take-home property-equity">
      <PageHeader
        phase="Other tools"
        title="Property equity"
        subtitle="Track how much of your home you own versus the mortgage, and how that compares with the cash you have put in."
      />

      <div className="take-home__layout">
        <div className="take-home__panel take-home__panel--form">
          <div className="take-home__panel-scroll">
            <PropertyEquityFields
              values={form}
              valueError={valueError}
              mortgageError={mortgageError}
              purchaseError={purchaseError}
              depositError={depositError}
              extraError={extraError}
              onValueChange={(value) => updateNumber('currentValue', value)}
              onValueError={setValueError}
              onMortgageChange={(value) => updateNumber('outstandingMortgage', value)}
              onMortgageError={setMortgageError}
              onPurchaseChange={(value) => updateNumber('purchasePrice', value)}
              onPurchaseError={setPurchaseError}
              onDepositChange={(value) => updateNumber('deposit', value)}
              onDepositError={setDepositError}
              onExtraChange={(value) => updateNumber('extraInvested', value)}
              onExtraError={setExtraError}
            />
          </div>

          <div className="take-home__actions">
            <p className="take-home__privacy">
              Updates when you leave a field. Saved in this tab only — not linked to Your finances.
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
              <button type="button" className="app__retry" onClick={() => void query.refetch()}>
                Try again
              </button>
            </div>
          )}

          {!error && !result && !loading && <PropertyEquityEmptyState />}

          {loading && !result && <p className="take-home__status app__status">Calculating…</p>}

          {result && (
            <div
              className={
                loading ? 'take-home-results take-home-results--loading' : 'take-home-results'
              }
            >
              <div className={heroClassName} aria-hidden={loading}>
                <p className="take-home-results__hero-label">
                  {result.isNegativeEquity ? 'Negative equity' : 'Current equity'}
                </p>
                <p className="take-home-results__hero-value">{formatCurrency(result.equity)}</p>
                <p className="take-home-results__hero-meta">
                  {result.isNegativeEquity
                    ? `Mortgage exceeds estimated value by ${formatCurrency(Math.abs(result.equity))}`
                    : `LTV ${formatSharePercent(result.loanToValuePercent, 1)} · you own ${formatSharePercent(result.ownershipPercent, 1)} of the home`}
                </p>
              </div>
              {loading && <p className="take-home__status app__status">Updating…</p>}
              <PropertyEquityResults result={result} />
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
