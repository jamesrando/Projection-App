namespace ProjectionApp.Domain.Finance;

public sealed record TakeHomeInput(
    decimal AnnualGrossSalary,
    string TaxCode = TaxCodeParser.DefaultTaxCode,
    PayFrequency PayFrequency = PayFrequency.Monthly,
    decimal PensionContributionPercent = 0m,
    PensionArrangement PensionArrangement = PensionArrangement.SalarySacrifice,
    StudentLoanPlan StudentLoanPlan = StudentLoanPlan.None,
    bool HasPostgraduateLoan = false);