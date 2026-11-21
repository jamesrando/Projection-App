import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CurrencyField } from '@/shared/ui/CurrencyField'
import { InvestmentsSavingsSplit } from '@/shared/ui/InvestmentsSavingsSplit'
import { PageHeader } from '@/shared/ui/PageHeader'
import { PercentField } from '@/shared/ui/PercentField'
import { Skeleton } from '@/shared/ui/Skeleton'
import { formatCurrency } from '@/shared/lib/format/currency'
import { formatPercent } from '@/shared/lib/format/percent'
import { sharePercentOfTotal } from '@/shared/lib/format/share'
import { InvestmentBreakdownDisclosure } from './components/InvestmentBreakdownDisclosure'
import { InvestmentBreakdownEditor } from './components/InvestmentBreakdownEditor'
import { ProfileFinanceTabs, type ProfileFinanceTab } from './components/ProfileFinanceTabs'
import { shouldShowInvestmentBreakdown } from './investmentHoldings'
import { useProfile } from './useProfile'
import { hasMinimumFinancesInputs, totalPosition, type ProfileFormState } from './model'

type ProfileField = keyof ProfileFormState

export function UserProfileScreen() {
  const navigate = useNavigate()
  const {
    profile,
    loading,
    saving,
    savePending,
    error,
    savedToServer,
    updateField,
    setInvestmentsEntryMode,
    updateInvestmentHoldings,
    investmentsEntryMode,
    investmentHoldings,
    retryLoad,
    retrySave,
  } = useProfile()
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ProfileField, string>>>({})
  const [holdingFieldErrors, setHoldingFieldErrors] = useState<
    Partial<
      Record<string, Partial<Record<'balance' | 'annualReturnRate' | 'monthlyContribution', string>>>
    >
  >({})

  function setFieldError(field: ProfileField, message: string | null) {
    setFieldErrors((current) => {
      const next = { ...current }
      if (message) {
        next[field] = message
      } else {
        delete next[field]
      }
      return next
    })
  }

  const position = totalPosition(profile) ?? 0
  const investments = profile.currentInvestments ?? 0
  const savings = profile.currentCashSavings ?? 0
  const investmentsShare = sharePercentOfTotal(investments, position)
  const savingsShare = sharePercentOfTotal(savings, position)
  const meetsMinimum = hasMinimumFinancesInputs(profile)
  const profileSynced = savedToServer && !saving && !savePending
  const canContinue = profileSynced && meetsMinimum
  const [showSavedConfirmation, setShowSavedConfirmation] = useState(false)
  const [activeFinanceTab, setActiveFinanceTab] = useState<ProfileFinanceTab>('investments')
  const wasSavingRef = useRef(false)

  useEffect(() => {
    const isSaving = saving || savePending

    if (isSaving) {
      wasSavingRef.current = true
      setShowSavedConfirmation(false)
      return
    }

    if (!wasSavingRef.current) {
      return
    }

    wasSavingRef.current = false

    if (!savedToServer || !meetsMinimum) {
      return
    }

    setShowSavedConfirmation(true)
    const timer = window.setTimeout(() => setShowSavedConfirmation(false), 2500)
    return () => window.clearTimeout(timer)
  }, [saving, savePending, savedToServer, meetsMinimum])
  const hasHoldingFieldErrors = Object.values(holdingFieldErrors).some(
    (rowErrors) => rowErrors && Object.keys(rowErrors).length > 0,
  )
  const hasFieldErrors = Object.keys(fieldErrors).length > 0 || hasHoldingFieldErrors
  const usingBreakdown = investmentsEntryMode === 'breakdown'
  const showInvestmentBreakdown = shouldShowInvestmentBreakdown(
    investmentsEntryMode,
    investmentHoldings,
  )

  useEffect(() => {
    if (hasHoldingFieldErrors) {
      setActiveFinanceTab('investments')
    }
  }, [hasHoldingFieldErrors])

  useEffect(() => {
    if (fieldErrors.currentCashSavings || fieldErrors.savingsInterestRate) {
      setActiveFinanceTab('savings')
    }
  }, [fieldErrors.currentCashSavings, fieldErrors.savingsInterestRate])

  function setHoldingFieldError(
    rowId: string,
    field: 'balance' | 'annualReturnRate' | 'monthlyContribution',
    message: string | null,
  ) {
    setHoldingFieldErrors((current) => {
      const next = { ...current }
      const row = { ...(next[rowId] ?? {}) }

      if (message) {
        row[field] = message
        next[rowId] = row
      } else {
        delete row[field]
        if (Object.keys(row).length === 0) {
          delete next[rowId]
        } else {
          next[rowId] = row
        }
      }

      return next
    })
  }

  return (
    <div className="profile">
      <PageHeader
        phase="Step 1 of 3"
        title="Your finances"
        subtitle="Enter your current balances, interest rates, and contributions. These inputs drive every goal calculation you run."
      />

      {loading && (
        <div className="profile__layout" aria-busy="true" aria-label="Loading profile">
          <aside className="profile-summary">
            <Skeleton className="skeleton--title" />
            <Skeleton lines={4} />
          </aside>
          <section className="profile-finance-card">
            <Skeleton lines={6} />
          </section>
        </div>
      )}

      {error && (
        <div className="app__error" role="alert">
          <strong>Something went wrong</strong>
          <p>{error}</p>
          <p className="app__hint">Make sure the API is running on http://localhost:5171.</p>
          <button type="button" className="app__retry" onClick={() => (saving ? retrySave() : retryLoad())}>
            Try again
          </button>
        </div>
      )}

      {!loading && (
        <div className="profile__workspace">
          <div className="profile__layout">
            <aside
              className="profile-summary"
              aria-label="Current position summary"
            >
              <div className="profile-summary__hero">
                <p className="profile-summary__eyebrow">Total position</p>
                <p className="profile-summary__total-value">{formatCurrency(position || null)}</p>
                <p className="profile-summary__hero-hint">
                  {position > 0
                    ? 'Live summary as you update balances on the right.'
                    : 'Add at least one balance to continue.'}
                </p>
              </div>

              {position > 0 && (
                <InvestmentsSavingsSplit
                  className="profile-summary__split"
                  investments={investments}
                  savings={savings}
                  investmentsShare={investmentsShare}
                  savingsShare={savingsShare}
                />
              )}

              {showInvestmentBreakdown && !usingBreakdown && (
                <InvestmentBreakdownDisclosure
                  className="profile-summary__breakdown"
                  holdings={investmentHoldings}
                />
              )}

              <dl className="profile-summary__tiles">
                <div className="profile-summary__tile">
                  <dt>Monthly contributions</dt>
                  <dd>{formatCurrency(profile.monthlyInvestmentContributions, true)}</dd>
                </div>
                <div className="profile-summary__tile">
                  <dt>Investment rate</dt>
                  <dd>{formatPercent(profile.investmentInterestRate)}</dd>
                </div>
                <div className="profile-summary__tile">
                  <dt>Savings rate</dt>
                  <dd>{formatPercent(profile.savingsInterestRate)}</dd>
                </div>
              </dl>
            </aside>

            <ProfileFinanceTabs
              activeTab={activeFinanceTab}
              onTabChange={setActiveFinanceTab}
              investmentsPanel={
                <>
                  <p className="profile-finance-panel__description">
                    Long-term accounts such as ISAs, pensions, and brokerage holdings.
                  </p>
                  <div className="profile-finance-panel__fields">
                    <div className="profile-section__mode-toggle">
                      {usingBreakdown ? (
                        <button
                          type="button"
                          className="profile-section__mode-link"
                          disabled={saving}
                          onClick={() => setInvestmentsEntryMode('simple')}
                        >
                          Use single total instead
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="profile-section__mode-link"
                          disabled={saving}
                          onClick={() => setInvestmentsEntryMode('breakdown')}
                        >
                          Break down by account or type
                        </button>
                      )}
                    </div>

                    {usingBreakdown ? (
                      <InvestmentBreakdownEditor
                        holdings={investmentHoldings}
                        disabled={saving}
                        rowErrors={holdingFieldErrors}
                        onChange={updateInvestmentHoldings}
                        onRowFieldError={setHoldingFieldError}
                      />
                    ) : (
                      <>
                        <CurrencyField
                          id="currentInvestments"
                          label="Current balance"
                          hint="Total balance across investment accounts."
                          value={profile.currentInvestments}
                          disabled={saving}
                          error={fieldErrors.currentInvestments}
                          onChange={(value) => updateField('currentInvestments', value)}
                          onError={(message) => setFieldError('currentInvestments', message)}
                        />

                        <div className="profile-section__row">
                          <PercentField
                            id="investmentInterestRate"
                            label="Annual interest rate"
                            hint="Compounded monthly. Enter 0 to 100."
                            value={profile.investmentInterestRate}
                            disabled={saving}
                            error={fieldErrors.investmentInterestRate}
                            onChange={(value) => updateField('investmentInterestRate', value)}
                            onError={(message) => setFieldError('investmentInterestRate', message)}
                          />

                          <CurrencyField
                            id="monthlyInvestmentContributions"
                            label="Monthly contributions"
                            hint="Optional. Added to investments each month."
                            value={profile.monthlyInvestmentContributions}
                            disabled={saving}
                            error={fieldErrors.monthlyInvestmentContributions}
                            onChange={(value) =>
                              updateField('monthlyInvestmentContributions', value)
                            }
                            onError={(message) =>
                              setFieldError('monthlyInvestmentContributions', message)
                            }
                          />
                        </div>
                      </>
                    )}
                  </div>
                </>
              }
              savingsPanel={
                <>
                  <p className="profile-finance-panel__description">
                    Accessible cash in checking, savings, and similar accounts.
                  </p>
                  <div className="profile-finance-panel__fields">
                    <div className="profile-section__row">
                      <CurrencyField
                        id="currentCashSavings"
                        label="Current balance"
                        hint="Cash in checking, savings, and similar accounts."
                        value={profile.currentCashSavings}
                        disabled={saving}
                        error={fieldErrors.currentCashSavings}
                        onChange={(value) => updateField('currentCashSavings', value)}
                        onError={(message) => setFieldError('currentCashSavings', message)}
                      />

                      <PercentField
                        id="savingsInterestRate"
                        label="Annual interest rate"
                        hint="Compounded monthly. Enter 0 to 100."
                        value={profile.savingsInterestRate}
                        disabled={saving}
                        error={fieldErrors.savingsInterestRate}
                        onChange={(value) => updateField('savingsInterestRate', value)}
                        onError={(message) => setFieldError('savingsInterestRate', message)}
                      />
                    </div>
                  </div>
                </>
              }
            />
          </div>

          <footer className="profile__footer">
            <div
              className="profile__save-status-wrap"
              aria-live="polite"
              aria-atomic="true"
            >
              {(saving || savePending) && <p className="profile__save-status">Saving…</p>}
              {!saving && !savePending && showSavedConfirmation && (
                <p className="profile__save-status profile__save-status--saved">Profile saved</p>
              )}
              {!saving && !savePending && savedToServer && !meetsMinimum && (
                <p className="profile__save-status">
                  Add an investment or cash savings balance to continue
                </p>
              )}
            </div>
            <div className="profile__footer-actions">
              <button
                type="button"
                className="profile__continue"
                disabled={!canContinue || hasFieldErrors}
                onClick={() => {
                  if (canContinue && !hasFieldErrors) {
                    navigate('/calculator')
                  }
                }}
              >
                Continue to calculator
              </button>
            </div>
          </footer>
        </div>
      )}
    </div>
  )
}
