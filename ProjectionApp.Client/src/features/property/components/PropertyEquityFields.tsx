import { CurrencyField } from '@/shared/ui/CurrencyField'
import type { PropertyEquityFormState } from '../propertyForm'

interface PropertyEquityFieldsProps {
  values: PropertyEquityFormState
  disabled?: boolean
  valueError?: string | null
  mortgageError?: string | null
  purchaseError?: string | null
  depositError?: string | null
  extraError?: string | null
  onValueChange: (value: number | null) => void
  onValueError: (message: string | null) => void
  onMortgageChange: (value: number | null) => void
  onMortgageError: (message: string | null) => void
  onPurchaseChange: (value: number | null) => void
  onPurchaseError: (message: string | null) => void
  onDepositChange: (value: number | null) => void
  onDepositError: (message: string | null) => void
  onExtraChange: (value: number | null) => void
  onExtraError: (message: string | null) => void
}

export function PropertyEquityFields({
  values,
  disabled = false,
  valueError,
  mortgageError,
  purchaseError,
  depositError,
  extraError,
  onValueChange,
  onValueError,
  onMortgageChange,
  onMortgageError,
  onPurchaseChange,
  onPurchaseError,
  onDepositChange,
  onDepositError,
  onExtraChange,
  onExtraError,
}: PropertyEquityFieldsProps) {
  return (
    <div className="take-home-form">
      <section className="take-home-form__section" aria-labelledby="property-section-home">
        <header className="take-home-form__section-head">
          <p id="property-section-home" className="take-home-form__eyebrow">
            Home &amp; mortgage
          </p>
        </header>
        <CurrencyField
          id="propertyCurrentValue"
          label="Current estimated value"
          hint="What the home would likely sell for today."
          value={values.currentValue}
          disabled={disabled}
          error={valueError}
          onChange={onValueChange}
          onError={onValueError}
        />
        <CurrencyField
          id="propertyOutstandingMortgage"
          label="Outstanding mortgage"
          hint="Balance left to repay. Enter 0 if you own it outright."
          value={values.outstandingMortgage}
          disabled={disabled}
          error={mortgageError}
          onChange={onMortgageChange}
          onError={onMortgageError}
        />
      </section>

      <section className="take-home-form__section" aria-labelledby="property-section-cash">
        <header className="take-home-form__section-head">
          <p id="property-section-cash" className="take-home-form__eyebrow">
            Cash you have put in
          </p>
          <p className="take-home-form__section-lead">
            Optional. Compares equity with what you have invested — it does not change the mortgage
            balance.
          </p>
        </header>
        <CurrencyField
          id="propertyPurchasePrice"
          label="Purchase price"
          hint="What you paid for the home, if you want value change since then."
          value={values.purchasePrice}
          disabled={disabled}
          error={purchaseError}
          onChange={onPurchaseChange}
          onError={onPurchaseError}
        />
        <CurrencyField
          id="propertyDeposit"
          label="Deposit"
          hint="Cash you put down at purchase, not the borrowed amount."
          value={values.deposit}
          disabled={disabled}
          error={depositError}
          onChange={onDepositChange}
          onError={onDepositError}
        />
        <CurrencyField
          id="propertyExtraInvested"
          label="Extra cash since purchase"
          hint="Overpayments, stamp duty, and renovations you paid for."
          value={values.extraInvested}
          disabled={disabled}
          error={extraError}
          onChange={onExtraChange}
          onError={onExtraError}
        />
      </section>
    </div>
  )
}
