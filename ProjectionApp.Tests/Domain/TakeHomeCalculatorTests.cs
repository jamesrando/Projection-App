using ProjectionApp.Domain.Finance;

namespace ProjectionApp.Tests.Domain;

public class TakeHomeCalculatorTests
{
    [Fact]
    public void Calculate_Plan2At50k_DeductsStudentLoan()
    {
        var baseline = TakeHomeCalculator.Calculate(new TakeHomeInput(50_000m));
        var withLoan = TakeHomeCalculator.Calculate(new TakeHomeInput(
            50_000m,
            StudentLoanPlan: StudentLoanPlan.Plan2));

        Assert.True(withLoan.StudentLoanAnnual > 0m);
        Assert.True(withLoan.NetAnnual < baseline.NetAnnual);
    }

    [Fact]
    public void Calculate_SalarySacrificePension_ReducesNiBase()
    {
        var netPay = TakeHomeCalculator.Calculate(new TakeHomeInput(
            50_000m,
            PensionContributionPercent: 5m,
            PensionArrangement: PensionArrangement.NetPay));

        var sacrifice = TakeHomeCalculator.Calculate(new TakeHomeInput(
            50_000m,
            PensionContributionPercent: 5m,
            PensionArrangement: PensionArrangement.SalarySacrifice));

        Assert.True(sacrifice.NationalInsuranceAnnual < netPay.NationalInsuranceAnnual);
    }

    [Fact]
    public void Calculate_PostgraduateStacked_IncludesBothLoans()
    {
        var undergradOnly = TakeHomeCalculator.Calculate(new TakeHomeInput(
            60_000m,
            StudentLoanPlan: StudentLoanPlan.Plan2));

        var stacked = TakeHomeCalculator.Calculate(new TakeHomeInput(
            60_000m,
            StudentLoanPlan: StudentLoanPlan.Plan2,
            HasPostgraduateLoan: true));

        Assert.True(stacked.StudentLoanAnnual > undergradOnly.StudentLoanAnnual);
    }

    [Fact]
    public void Calculate_MonthlyNiDiffersFromAnnualisedAt50k()
    {
        var monthly = TakeHomeCalculator.Calculate(new TakeHomeInput(50_000m, PayFrequency: PayFrequency.Monthly));
        var annually = TakeHomeCalculator.Calculate(new TakeHomeInput(50_000m, PayFrequency: PayFrequency.Annually));

        Assert.NotEqual(monthly.NationalInsuranceAnnual, annually.NationalInsuranceAnnual);
    }
}