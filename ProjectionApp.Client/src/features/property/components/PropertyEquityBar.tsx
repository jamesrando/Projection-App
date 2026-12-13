import { formatCurrency } from '@/shared/lib/format/currency'
import { formatSharePercent } from '@/shared/lib/format/share'
import { ownershipShareOfValue } from '../propertyEquity'
import type { PropertyEquityResult } from '../types'

interface PropertyEquityBarProps {
  result: PropertyEquityResult
}

export function PropertyEquityBar({ result }: PropertyEquityBarProps) {
  const { equityShare, mortgageShare } = ownershipShareOfValue(result)
  const categories = [
    {
      key: 'equity',
      label: 'Your equity',
      description: result.isNegativeEquity
        ? 'Estimated value is below the remaining mortgage'
        : 'The share of the home you own',
      amount: result.equity,
      share: equityShare,
      segmentClass: 'goal-split__segment--equity',
      dotClass: 'goal-split__dot--equity',
    },
    {
      key: 'mortgage',
      label: 'Remaining mortgage',
      description: 'Still owed to the lender',
      amount: result.outstandingMortgage,
      share: mortgageShare,
      segmentClass: 'goal-split__segment--mortgage',
      dotClass: 'goal-split__dot--mortgage',
    },
  ] as const

  return (
    <div className="goal-split">
      <div
        className="goal-split__bar"
        role="img"
        aria-label={`Your equity ${formatSharePercent(equityShare, 1)}, remaining mortgage ${formatSharePercent(mortgageShare, 1)}`}
      >
        {categories.map((category) =>
          category.share > 0 ? (
            <span
              key={category.key}
              className={`goal-split__segment ${category.segmentClass}`}
              style={{ width: `${category.share}%` }}
            />
          ) : null,
        )}
      </div>
      <ul className="goal-split__legend">
        {categories.map((category) => (
          <li key={category.key} className="goal-split__legend-item">
            <span className={`goal-split__dot ${category.dotClass}`} aria-hidden="true" />
            <div className="goal-split__legend-copy">
              <span className="goal-split__legend-label">{category.label}</span>
              <span className="goal-split__legend-value">{formatCurrency(category.amount)}</span>
              <span className="goal-split__legend-hint">{category.description}</span>
            </div>
            <span className="goal-split__legend-share">{formatSharePercent(category.share, 1)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
