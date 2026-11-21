namespace ProjectionApp.Domain.Finance;

public sealed record TakeHomeBreakdown(
    decimal AnnualGrossSalary,
    decimal PensionEmployeeAnnual,
    decimal IncomeTaxAnnual,
    decimal NationalInsuranceAnnual,
    decimal StudentLoanAnnual,
    decimal TotalDeductionsAnnual,
    decimal NetAnnual,
    decimal NetMonthly,
    decimal IncomeTaxMonthly,
    decimal NationalInsuranceMonthly,
    decimal StudentLoanMonthly,
    decimal PensionEmployeeMonthly,
    string TaxCodeUsed,
    PayFrequency PayFrequency);