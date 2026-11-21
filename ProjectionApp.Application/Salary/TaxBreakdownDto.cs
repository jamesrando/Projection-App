namespace ProjectionApp.Application.Salary;

public sealed record TaxBreakdownDto(
    decimal IncomeTaxAnnual,
    decimal NationalInsuranceAnnual,
    decimal StudentLoanAnnual,
    decimal PensionEmployeeAnnual,
    decimal TotalDeductionsAnnual,
    decimal IncomeTaxMonthly,
    decimal NationalInsuranceMonthly,
    decimal StudentLoanMonthly,
    decimal PensionEmployeeMonthly,
    decimal TotalDeductionsMonthly);