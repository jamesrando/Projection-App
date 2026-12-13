import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { CurrencyField } from '@/shared/ui/CurrencyField'
import { PercentField } from '@/shared/ui/PercentField'
import { formatCurrency } from '@/shared/lib/format/currency'
import { formatPercent } from '@/shared/lib/format/percent'
import { sessionPropertyEquityBalance } from '@/features/property/propertySession'
import {
  canAddPropertyEquityHolding,
  createInvestmentHoldingRow,
  defaultCategoryForNewHolding,
  INVESTMENT_CATEGORY_OPTIONS,
  investmentCategoryLabel,
  rollupInvestmentHoldings,
  type InvestmentCategory,
  type InvestmentHoldingRow,
} from '../investmentHoldings'

function holdingSummaryHint(row: InvestmentHoldingRow): string {
  const parts: string[] = []
  parts.push(`${formatCurrency(row.balance, true)} balance`)
  if (row.annualReturnRate !== null) {
    parts.push(formatPercent(row.annualReturnRate))
  }
  if (row.monthlyContribution !== null) {
    parts.push(`${formatCurrency(row.monthlyContribution, true)}/mo`)
  }
  return parts.join(' · ')
}

function rowHasErrors(
  rowErrors: InvestmentBreakdownEditorProps['rowErrors'],
  rowId: string,
): boolean {
  const errors = rowErrors[rowId]
  return Boolean(errors && Object.keys(errors).length > 0)
}

function resolveExpandedId(
  holdings: InvestmentHoldingRow[],
  expandedId: string | null,
  expandIntentId: string | null,
): string | null {
  if (expandIntentId && holdings.some((holding) => holding.id === expandIntentId)) {
    return expandIntentId
  }

  if (expandedId !== null && holdings.some((holding) => holding.id === expandedId)) {
    return expandedId
  }

  return null
}

interface InvestmentBreakdownEditorProps {
  holdings: InvestmentHoldingRow[]
  disabled?: boolean
  rowErrors: Partial<Record<string, Partial<Record<'balance' | 'annualReturnRate' | 'monthlyContribution', string>>>>
  onChange: (holdings: InvestmentHoldingRow[]) => void
  onRowFieldError: (
    rowId: string,
    field: 'balance' | 'annualReturnRate' | 'monthlyContribution',
    message: string | null,
  ) => void
}

function updateRow(
  holdings: InvestmentHoldingRow[],
  rowId: string,
  patch: Partial<InvestmentHoldingRow>,
): InvestmentHoldingRow[] {
  return holdings.map((row) => (row.id === rowId ? { ...row, ...patch } : row))
}

interface InvestmentBreakdownAccordionRowProps {
  row: InvestmentHoldingRow
  index: number
  holdings: InvestmentHoldingRow[]
  disabled: boolean
  canRemove: boolean
  isExpanded: boolean
  errors: Partial<Record<'balance' | 'annualReturnRate' | 'monthlyContribution', string>>
  hasErrors: boolean
  onChange: (holdings: InvestmentHoldingRow[]) => void
  onRowFieldError: InvestmentBreakdownEditorProps['onRowFieldError']
  onToggle: () => void
  onRemove: () => void
}

function InvestmentBreakdownAccordionRow({
  row,
  index,
  holdings,
  disabled,
  canRemove,
  isExpanded,
  errors,
  hasErrors,
  onChange,
  onRowFieldError,
  onToggle,
  onRemove,
}: InvestmentBreakdownAccordionRowProps) {
  const panelId = useId()
  const showCustomLabel = row.category === 'other'
  const label = investmentCategoryLabel(row.category, row.customLabel) || `Holding ${index + 1}`

  return (
    <li
      data-holding-id={row.id}
      className={`investment-breakdown__row investment-breakdown__row--accordion${
        hasErrors ? ' investment-breakdown__row--invalid' : ''
      }`}
    >
      <div className="investment-breakdown__row-shell">
        <button
          type="button"
          className="investment-breakdown__row-trigger"
          aria-expanded={isExpanded}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span
            className={`investment-breakdown__chevron${
              isExpanded ? ' investment-breakdown__chevron--open' : ''
            }`}
            aria-hidden="true"
          />
          <span className="investment-breakdown__row-trigger-copy">
            <span className="investment-breakdown__row-title">{label}</span>
            <span className="investment-breakdown__row-trigger-hint">
              {hasErrors ? 'Fix fields below' : holdingSummaryHint(row)}
            </span>
          </span>
        </button>
        <button
          type="button"
          className="investment-breakdown__remove"
          disabled={disabled || !canRemove}
          onClick={onRemove}
        >
          Remove
        </button>
      </div>

      {isExpanded && (
        <div id={panelId} className="investment-breakdown__row-panel">
          <div className="investment-breakdown__row-grid">
            <div className="investment-breakdown__field investment-breakdown__field--category">
              <label htmlFor={`${row.id}-category`}>Type</label>
              <select
                id={`${row.id}-category`}
                className="investment-breakdown__select"
                disabled={disabled}
                value={row.category}
                onChange={(event) =>
                  onChange(
                    updateRow(holdings, row.id, {
                      category: event.target.value as InvestmentCategory,
                    }),
                  )
                }
              >
                {INVESTMENT_CATEGORY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {showCustomLabel && (
              <div className="investment-breakdown__field investment-breakdown__field--label">
                <label htmlFor={`${row.id}-label`}>Label</label>
                <input
                  id={`${row.id}-label`}
                  className="investment-breakdown__text-input"
                  type="text"
                  disabled={disabled}
                  placeholder="e.g. Trading account"
                  value={row.customLabel ?? ''}
                  onChange={(event) =>
                    onChange(
                      updateRow(holdings, row.id, {
                        customLabel: event.target.value.trim() === '' ? null : event.target.value,
                      }),
                    )
                  }
                />
              </div>
            )}

            <CurrencyField
              id={`${row.id}-balance`}
              label="Balance"
              hint="Current value in this account or asset."
              value={row.balance}
              disabled={disabled}
              error={errors.balance}
              onChange={(value) => onChange(updateRow(holdings, row.id, { balance: value }))}
              onError={(message) => onRowFieldError(row.id, 'balance', message)}
            />

            <PercentField
              id={`${row.id}-rate`}
              label="Expected return"
              hint="Annual return, compounded monthly."
              value={row.annualReturnRate}
              disabled={disabled}
              error={errors.annualReturnRate}
              onChange={(value) => onChange(updateRow(holdings, row.id, { annualReturnRate: value }))}
              onError={(message) => onRowFieldError(row.id, 'annualReturnRate', message)}
            />

            <CurrencyField
              id={`${row.id}-contribution`}
              label="Monthly contribution"
              hint="Optional. Added to this holding each month."
              value={row.monthlyContribution}
              disabled={disabled}
              error={errors.monthlyContribution}
              onChange={(value) =>
                onChange(updateRow(holdings, row.id, { monthlyContribution: value }))
              }
              onError={(message) => onRowFieldError(row.id, 'monthlyContribution', message)}
            />
          </div>
        </div>
      )}
    </li>
  )
}

export function InvestmentBreakdownEditor({
  holdings,
  disabled = false,
  rowErrors,
  onChange,
  onRowFieldError,
}: InvestmentBreakdownEditorProps) {
  const rollup = rollupInvestmentHoldings(holdings)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const expandIntentRef = useRef<string | null>(null)
  const scrollToExpandedIdRef = useRef<string | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const holdingsRef = useRef(holdings)
  holdingsRef.current = holdings

  const activeExpandedId = resolveExpandedId(holdings, expandedId, expandIntentRef.current)

  useLayoutEffect(() => {
    const intent = expandIntentRef.current
    if (intent && holdings.some((holding) => holding.id === intent)) {
      setExpandedId(intent)
      expandIntentRef.current = null
    }
  }, [holdings])

  useEffect(() => {
    if (holdings.length === 0) {
      expandIntentRef.current = null
      setExpandedId(null)
      return
    }

    setExpandedId((current) => resolveExpandedId(holdings, current, expandIntentRef.current))
  }, [holdings])

  useEffect(() => {
    const rowWithError = holdingsRef.current.find((holding) =>
      rowHasErrors(rowErrors, holding.id),
    )
    if (rowWithError) {
      expandIntentRef.current = null
      setExpandedId(rowWithError.id)
    }
  }, [rowErrors])

  useEffect(() => {
    const targetId = scrollToExpandedIdRef.current
    if (targetId === null || activeExpandedId !== targetId) {
      return
    }

    scrollToExpandedIdRef.current = null
    const row = listRef.current?.querySelector<HTMLElement>(`[data-holding-id="${targetId}"]`)
    row?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [activeExpandedId, holdings])

  const propertyEquityBalance = sessionPropertyEquityBalance()
  const showPropertyEquityOption = canAddPropertyEquityHolding(holdings, propertyEquityBalance)

  function appendHolding(row: InvestmentHoldingRow) {
    expandIntentRef.current = row.id
    scrollToExpandedIdRef.current = row.id
    setExpandedId(row.id)
    onChange([...holdings, row])
  }

  function addHolding() {
    appendHolding(
      createInvestmentHoldingRow({
        category: defaultCategoryForNewHolding(holdings),
      }),
    )
  }

  function addPropertyEquityHolding() {
    if (propertyEquityBalance === null) {
      return
    }

    appendHolding(
      createInvestmentHoldingRow({
        category: 'propertyEquity',
        balance: propertyEquityBalance,
      }),
    )
  }

  function removeHolding(rowId: string) {
    if (expandIntentRef.current === rowId) {
      expandIntentRef.current = null
    }

    const remaining = holdings.filter((holding) => holding.id !== rowId)
    onChange(remaining)

    if (activeExpandedId === rowId) {
      setExpandedId(null)
    }
  }

  function toggleExpanded(rowId: string) {
    expandIntentRef.current = null
    setExpandedId(activeExpandedId === rowId ? null : rowId)
  }

  return (
    <div className="investment-breakdown">
      <p className="investment-breakdown__rollup">
        Combined total{' '}
        <strong>{formatCurrency(rollup.totalBalance, true)}</strong>
        {rollup.weightedAnnualReturnRate !== null && (
          <>
            {' '}
            at <strong>{formatPercent(rollup.weightedAnnualReturnRate)}</strong> weighted return
          </>
        )}
        {rollup.totalMonthlyContributions !== null && (
          <>
            {' '}
            with <strong>{formatCurrency(rollup.totalMonthlyContributions, true)}</strong>/mo added
          </>
        )}
      </p>

      <ul ref={listRef} className="investment-breakdown__list">
        {holdings.map((row, index) => (
          <InvestmentBreakdownAccordionRow
            key={row.id}
            row={row}
            index={index}
            holdings={holdings}
            disabled={disabled}
            canRemove={holdings.length > 1}
            isExpanded={activeExpandedId === row.id}
            errors={rowErrors[row.id] ?? {}}
            hasErrors={rowHasErrors(rowErrors, row.id)}
            onChange={onChange}
            onRowFieldError={onRowFieldError}
            onToggle={() => toggleExpanded(row.id)}
            onRemove={() => removeHolding(row.id)}
          />
        ))}
      </ul>

      <div className="investment-breakdown__actions">
        <button
          type="button"
          className="investment-breakdown__add"
          disabled={disabled}
          onClick={addHolding}
        >
          Add another holding
        </button>
        {showPropertyEquityOption && propertyEquityBalance !== null && (
          <button
            type="button"
            className="investment-breakdown__add investment-breakdown__add--property"
            disabled={disabled}
            onClick={addPropertyEquityHolding}
          >
            Add property equity ({formatCurrency(propertyEquityBalance)})
          </button>
        )}
      </div>
    </div>
  )
}
