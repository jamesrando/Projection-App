namespace ProjectionApp.Domain.Finance;

public static class TakeHomeCalculator
{
    public static TakeHomeBreakdown Calculate(TakeHomeInput input)
    {
        if (!TaxCodeParser.TryParse(input.TaxCode, out var taxCode, out _))
        {
            taxCode = new TaxCodeInfo(TaxCodeParser.DefaultTaxCode, 12_570m, TaxCodeKind.Standard);
        }

        var gross = input.AnnualGrossSalary;
        var pensionPercent = Math.Clamp(input.PensionContributionPercent, 0m, 100m);
        var pensionAnnual = pensionPercent > 0m
            ? TakeHomeTax.RoundPence(gross * pensionPercent / 100m)
            : 0m;

        var arrangement = pensionPercent > 0m ? input.PensionArrangement : PensionArrangement.SalarySacrifice;

        decimal taxablePay;
        decimal niAndLoanPay;
        decimal adjustedNetIncomeForTaper;
        decimal pensionDeductedFromPayslip;

        switch (arrangement)
        {
            case PensionArrangement.SalarySacrifice:
                taxablePay = gross - pensionAnnual;
                niAndLoanPay = gross - pensionAnnual;
                adjustedNetIncomeForTaper = gross - pensionAnnual;
                pensionDeductedFromPayslip = pensionAnnual;
                break;
            case PensionArrangement.NetPay:
                taxablePay = gross - pensionAnnual;
                niAndLoanPay = gross;
                adjustedNetIncomeForTaper = gross - pensionAnnual;
                pensionDeductedFromPayslip = pensionAnnual;
                break;
            default:
                taxablePay = gross;
                niAndLoanPay = gross;
                adjustedNetIncomeForTaper = gross;
                pensionDeductedFromPayslip = pensionAnnual > 0m
                    ? TakeHomeTax.RoundPence(pensionAnnual * 0.80m)
                    : 0m;
                break;
        }

        var incomeTax = TakeHomeTax.CalculateIncomeTax(
            taxablePay,
            taxCode,
            adjustedNetIncomeForTaper);

        var nationalInsurance = NationalInsuranceCalculator.CalculateAnnual(niAndLoanPay, input.PayFrequency);
        var studentLoan = StudentLoanCalculator.CalculateAnnual(
            niAndLoanPay,
            input.PayFrequency,
            input.StudentLoanPlan,
            input.HasPostgraduateLoan);

        var totalDeductions = incomeTax + nationalInsurance + studentLoan + pensionDeductedFromPayslip;
        var netAnnual = TakeHomeTax.RoundPence(gross - totalDeductions);
        var netMonthly = TakeHomeTax.RoundPence(netAnnual / 12m);

        return new TakeHomeBreakdown(
            AnnualGrossSalary: gross,
            PensionEmployeeAnnual: pensionDeductedFromPayslip,
            IncomeTaxAnnual: incomeTax,
            NationalInsuranceAnnual: nationalInsurance,
            StudentLoanAnnual: studentLoan,
            TotalDeductionsAnnual: RoundPence(totalDeductions),
            NetAnnual: netAnnual,
            NetMonthly: netMonthly,
            IncomeTaxMonthly: TakeHomeTax.RoundPence(incomeTax / 12m),
            NationalInsuranceMonthly: TakeHomeTax.RoundPence(nationalInsurance / 12m),
            StudentLoanMonthly: TakeHomeTax.RoundPence(studentLoan / 12m),
            PensionEmployeeMonthly: TakeHomeTax.RoundPence(pensionDeductedFromPayslip / 12m),
            TaxCodeUsed: taxCode.Code,
            PayFrequency: input.PayFrequency);
    }

    private static decimal RoundPence(decimal value) => TakeHomeTax.RoundPence(value);
}