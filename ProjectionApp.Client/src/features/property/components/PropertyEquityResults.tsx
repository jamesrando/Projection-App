import { formatCurrency } from '@/shared/lib/format/currency'
import { formatSharePercent } from '@/shared/lib/format/share'
import type { PropertyEquityResult } from '../types'
import { PropertyEquityBar } from './PropertyEquityBar'

interface BreakdownLine {
  key: string
  label: string
  amount: number
  kind: 'gross' | 'deduction' | 'net' | 'plain' | 'gain' | 'loss'
}

function signedAmount(amount: number, kind: BreakdownLine['kind']): string {
  const formatted = formatCurrency(Math.abs(amount))
  if (kind === 'deduction' || amount < 0) {
    return `−${formatted}`
  }

  if (kind === 'gain' && amount > 0) {
    return `+${formatted}`
  }

  return formatted
}

function changeKind(amount: number | null): 'gain' | 'loss' | 'plain' {
  if (amount === null || amount === 0) {
    return 'plain'
  }

  return amount > 0 ? 'gain' : 'loss'
}

function buildLines(result: PropertyEquityResult): BreakdownLine[] {
  const lines: BreakdownLine[] = [
    { key: 'value', label: 'Estimated value', amount: result.currentValue, kind: 'gross' },
    {
      key: 'mortgage',
      label: 'Outstanding mortgage',
      amount: result.outstandingMortgage,
      kind: 'deduction',
    },
    {
      key: 'equity',
      label: result.isNegativeEquity ? 'Negative equity' : 'Current equity',
      amount: result.equity,
      kind: 'net',
    },
  ]

  if (result.purchasePrice !== null) {
    lines.push({
      key: 'purchase',
      label: 'Purchase price',
      amount: result.purchasePrice,
      kind: 'plain',
    })
  }

  if (result.valueChangeSincePurchase !== null) {
    lines.push({
      key: 'valueChange',
      label: 'Value change since purchase',
      amount: result.valueChangeSincePurchase,
      kind: changeKind(result.valueChangeSincePurchase),
    })
  }

  if (result.deposit !== null) {
    lines.push({ key: 'deposit', label: 'Deposit', amount: result.deposit, kind: 'plain' })
  }

  if (result.extraInvested !== null) {
    lines.push({
      key: 'extra',
      label: 'Extra cash since purchase',
      amount: result.extraInvested,
      kind: 'plain',
    })
  }

  if (result.totalCashInvested !== null) {
    lines.push({
      key: 'cashIn',
      label: 'Total cash invested',
      amount: result.totalCashInvested,
      kind: 'plain',
    })
  }

  if (result.equityVersusCashInvested !== null) {
    lines.push({
      key: 'versusCash',
      label: 'Equity vs cash invested',
      amount: result.equityVersusCashInvested,
      kind: changeKind(result.equityVersusCashInvested),
    })
  }

  return lines
}

interface PropertyEquityResultsProps {
  result: PropertyEquityResult
}

export function PropertyEquityResults({ result }: PropertyEquityResultsProps) {
  const lines = buildLines(result)

  return (
    <div className="take-home-results__body">
      <div className="take-home-results__split">
        <section className="take-home-payslip" aria-labelledby="property-breakdown-title">
          <header className="take-home-payslip__header">
            <div>
              <h3 id="property-breakdown-title" className="take-home-payslip__title">
                How equity is calculated
              </h3>
              <p className="take-home-payslip__meta">
                LTV {formatSharePercent(result.loanToValuePercent, 1)} · you own{' '}
                {formatSharePercent(result.ownershipPercent, 1)}
              </p>
            </div>
          </header>
          <table className="take-home-payslip__table">
            <caption className="take-home-payslip__caption">Property equity breakdown</caption>
            <tbody>
              {lines.map((line) => (
                <tr
                  key={line.key}
                  className={`take-home-payslip__row take-home-payslip__row--${line.kind}${line.key === 'equity' && result.isNegativeEquity ? ' take-home-payslip__row--loss' : ''}`}
                >
                  <th scope="row">{line.label}</th>
                  <td>{signedAmount(line.amount, line.kind)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="take-home-budget-card" aria-labelledby="property-split-title">
          <header className="take-home-budget-card__header">
            <h3 id="property-split-title" className="take-home-budget-card__title">
              Who owns the home
            </h3>
            <p className="take-home-budget-card__description">
              Your equity versus the remaining mortgage, as a share of the current estimated value.
            </p>
          </header>
          <PropertyEquityBar result={result} />
        </section>
      </div>

      <p className="salary-disclaimer take-home-results__disclaimer">
        Estimate only — not a valuation or mortgage advice. Under Your finances, you can add this
        equity as a Property (equity) holding when you add investments.
      </p>
    </div>
  )
}
