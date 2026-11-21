using ProjectionApp.Domain.Finance;

namespace ProjectionApp.Application.Salary;

public sealed record CalculateTakeHomeRequest(
    decimal? AnnualGrossSalary = null,
    string? TaxCode = null,
    PayFrequency? PayFrequency = null,
    decimal? PensionContributionPercent = null,
    PensionArrangement? PensionArrangement = null,
    StudentLoanPlan? StudentLoanPlan = null,
    bool? HasPostgraduateLoan = null);