using ProjectionApp.Domain.Entities;
using ProjectionApp.Domain.Finance;
using ProjectionApp.Domain.Goals;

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

    [Theory]
    [InlineData(25_000, 2_486, 993.96, 21_520.04)]
    [InlineData(50_000, 7_486, 2_993.88, 39_520.12)]
    [InlineData(100_000, 27_432, 4_010.04, 68_557.96)]
    [InlineData(150_000, 53_703, 5_010, 91_287)]
    public void Calculate_DefaultCodeMonthly_Matches2026Rates(
        int gross,
        decimal incomeTax,
        decimal nationalInsurance,
        decimal netAnnual)
    {
        var result = TakeHomeCalculator.Calculate(new TakeHomeInput(gross));

        Assert.Equal(TakeHomeTax.TaxYear, "2026/27");
        Assert.Equal(incomeTax, result.IncomeTaxAnnual);
        Assert.Equal(nationalInsurance, result.NationalInsuranceAnnual);
        Assert.Equal(netAnnual, result.NetAnnual);
    }

    [Fact]
    public void Calculate_AtZero_NoDeductions()
    {
        var result = TakeHomeCalculator.Calculate(new TakeHomeInput(0m));

        Assert.Equal(0m, result.IncomeTaxAnnual);
        Assert.Equal(0m, result.NationalInsuranceAnnual);
        Assert.Equal(0m, result.NetAnnual);
    }

    [Fact]
    public void GoalInference_UsesTheSameDefaultTakeHomeAsSalaryOnly()
    {
        const decimal salary = 100_000m;
        var takeHome = TakeHomeCalculator.Calculate(new TakeHomeInput(salary));
        var expectedSavings = BudgetSplitter.Split(takeHome.NetAnnual).Savings.Monthly;

        var (contribution, inferred) = GoalContributionResolver.Resolve(new UserProfile
        {
            AnnualSalary = salary,
        });

        Assert.True(inferred);
        Assert.Equal(expectedSavings, contribution);
    }
}