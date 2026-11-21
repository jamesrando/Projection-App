using FluentResults;
using ProjectionApp.Application.Common;
using ProjectionApp.Application.Profiles;
using ProjectionApp.Domain.Entities;
using ProjectionApp.Domain.Finance;
namespace ProjectionApp.Application.Salary;

public sealed class SalaryService(IUserProfileRepository repository) : ISalaryService
{
    public async Task<Result<TakeHomeResultDto>> CalculateTakeHomeAsync(
        CalculateTakeHomeRequest? request = null,
        CancellationToken cancellationToken = default)
    {
        var profile = await repository.GetAsync(cancellationToken);
        var inputResult = ResolveTakeHomeInput(request, profile);
        if (inputResult.IsFailed)
        {
            return Result.Fail<TakeHomeResultDto>(inputResult.Errors);
        }

        var input = inputResult.Value;
        if (input.AnnualGrossSalary <= 0m)
        {
            return Result.Fail<TakeHomeResultDto>(
                new ValidationError("Annual gross salary must be greater than zero."));
        }

        if (!TaxCodeParser.TryParse(input.TaxCode, out _, out var taxCodeError))
        {
            return Result.Fail<TakeHomeResultDto>(new ValidationError(taxCodeError ?? "Invalid tax code."));
        }

        if (input.PensionContributionPercent is < 0 or > 100)
        {
            return Result.Fail<TakeHomeResultDto>(
                new ValidationError("Pension contribution percent must be between 0 and 100."));
        }

        var breakdown = TakeHomeCalculator.Calculate(input);
        var budgetSplit = BudgetSplitter.Split(breakdown.NetAnnual);

        return Result.Ok(new TakeHomeResultDto(
            AnnualGrossSalary: breakdown.AnnualGrossSalary,
            TaxBreakdown: breakdown.ToDto(),
            NetAnnual: breakdown.NetAnnual,
            NetMonthly: breakdown.NetMonthly,
            BudgetSplit: budgetSplit.ToDto(),
            TaxYear: TakeHomeTax.TaxYear,
            TaxCodeUsed: breakdown.TaxCodeUsed,
            PayFrequency: breakdown.PayFrequency,
            PensionArrangementUsed: input.PensionContributionPercent > 0m
                ? input.PensionArrangement
                : PensionArrangement.SalarySacrifice,
            StudentLoanPlanUsed: input.StudentLoanPlan,
            HasPostgraduateLoan: input.HasPostgraduateLoan));
    }

    private static Result<TakeHomeInput> ResolveTakeHomeInput(
        CalculateTakeHomeRequest? request,
        UserProfile? profile)
    {
        decimal? salary = request?.AnnualGrossSalary is decimal requestSalary
            ? requestSalary
            : profile?.AnnualSalary;

        if (salary is not decimal resolvedSalary)
        {
            return Result.Fail<TakeHomeInput>(
                new ValidationError(
                    "Annual gross salary is required. Enter a salary or save one in your profile."));
        }

        var taxCode = string.IsNullOrWhiteSpace(request?.TaxCode)
            ? TaxCodeParser.DefaultTaxCode
            : request.TaxCode.Trim();
        var payFrequency = request?.PayFrequency ?? PayFrequency.Monthly;
        var pensionPercent = request?.PensionContributionPercent ?? 0m;
        var pensionArrangement = request?.PensionArrangement ?? PensionArrangement.SalarySacrifice;
        var studentLoanPlan = request?.StudentLoanPlan ?? StudentLoanPlan.None;
        var hasPostgrad = request?.HasPostgraduateLoan ?? false;

        return Result.Ok(new TakeHomeInput(
            AnnualGrossSalary: resolvedSalary,
            TaxCode: taxCode,
            PayFrequency: payFrequency,
            PensionContributionPercent: pensionPercent,
            PensionArrangement: pensionArrangement,
            StudentLoanPlan: studentLoanPlan,
            HasPostgraduateLoan: hasPostgrad));
    }

}