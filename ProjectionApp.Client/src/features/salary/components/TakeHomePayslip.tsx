import { useId, useState } from 'react'
import { formatCurrency } from '@/shared/lib/format/currency'
import type { TakeHomeResult } from '../types'

type AmountPeriod = 'annual' | 'monthly'

interface PayslipLine {
  key: string
  label: string
  amount: number
  kind: 'gross' | 'deduction' | 'net'
}

function linesForPeriod(result: TakeHomeResult, period: AmountPeriod): PayslipLine[] {
  const { taxBreakdown } = result
  const pick = (annual: number, monthly: number) => (period === 'annual' ? annual : monthly)

  const deductions = [
    {
      key: 'incomeTax',
      label: 'Income tax',
      amount: pick(taxBreakdown.incomeTaxAnnual, taxBreakdown.incomeTaxMonthly),
      kind: 'deduction' as const,
    },
    {
      key: 'ni',
      label: 'National Insurance',
      amount: pick(taxBreakdown.nationalInsuranceAnnual, taxBreakdown.nationalInsuranceMonthly),
      kind: 'deduction' as const,
    },
    {
      key: 'studentLoan',
      label: 'Student loan',
      amount: pick(taxBreakdown.studentLoanAnnual, taxBreakdown.studentLoanMonthly),
      kind: 'deduction' as const,
    },
    {
      key: 'pension',
      label: 'Pension (employee)',
      amount: pick(taxBreakdown.pensionEmployeeAnnual, taxBreakdown.pensionEmployeeMonthly),
      kind: 'deduction' as const,
    },
  ].filter((line) => line.amount > 0) satisfies PayslipLine[]

  return [
    {
      key: 'gross',
      label: 'Gross pay',
      amount: pick(result.annualGrossSalary, result.annualGrossSalary / 12),
      kind: 'gross' as const,
    },
    ...deductions,
    {
      key: 'net',
      label: 'Net take-home',
      amount: pick(result.netAnnual, result.netMonthly),
      kind: 'net' as const,
    },
  ]
}

interface TakeHomePayslipProps {
  result: TakeHomeResult
  meta: string
}

export function TakeHomePayslip({ result, meta }: TakeHomePayslipProps) {
  const [period, setPeriod] = useState<AmountPeriod>('annual')
  const groupId = useId()
  const lines = linesForPeriod(result, period)
  const showPence = period === 'monthly'

  return (
    <section className="take-home-payslip" aria-labelledby={`${groupId}-title`}>
      <header className="take-home-payslip__header">
        <div>
          <h3 id={`${groupId}-title`} className="take-home-payslip__title">
            How your pay is calculated
          </h3>
          <p className="take-home-payslip__meta">{meta}</p>
        </div>
        <div className="take-home-payslip__toggle" role="group" aria-label="Amount period">
          <button
            type="button"
            className={`take-home-payslip__toggle-btn${period === 'annual' ? ' take-home-payslip__toggle-btn--active' : ''}`}
            aria-pressed={period === 'annual'}
            onClick={() => setPeriod('annual')}
          >
            Annual
          </button>
          <button
            type="button"
            className={`take-home-payslip__toggle-btn${period === 'monthly' ? ' take-home-payslip__toggle-btn--active' : ''}`}
            aria-pressed={period === 'monthly'}
            onClick={() => setPeriod('monthly')}
          >
            Monthly
          </button>
        </div>
      </header>
      <table className="take-home-payslip__table">
        <caption className="take-home-payslip__caption">
          {period === 'annual' ? 'Annual' : 'Monthly'} payslip estimate
        </caption>
        <tbody>
          {lines.map((line) => (
            <tr
              key={line.key}
              className={`take-home-payslip__row take-home-payslip__row--${line.kind}`}
            >
              <th scope="row">{line.label}</th>
              <td>
                {line.kind === 'deduction'
                  ? `−${formatCurrency(line.amount, showPence)}`
                  : formatCurrency(line.amount, showPence)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}