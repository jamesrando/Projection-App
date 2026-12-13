using FluentResults;
using ProjectionApp.Application.Common;
using ProjectionApp.Domain.Finance;

namespace ProjectionApp.Application.Property;

public sealed class PropertyEquityService : IPropertyEquityService
{
    public Task<Result<PropertyEquityResultDto>> CalculateAsync(
        CalculatePropertyEquityRequest? request,
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        if (request is null)
        {
            return Task.FromResult(Result.Fail<PropertyEquityResultDto>(
                new ValidationError("Current property value and outstanding mortgage are required.")));
        }

        var validationError = Validate(request);
        if (validationError is not null)
        {
            return Task.FromResult(Result.Fail<PropertyEquityResultDto>(validationError));
        }

        var breakdown = PropertyEquityCalculator.Calculate(new PropertyEquityInput(
            CurrentValue: request.CurrentValue,
            OutstandingMortgage: request.OutstandingMortgage,
            PurchasePrice: request.PurchasePrice,
            Deposit: request.Deposit,
            ExtraInvested: request.ExtraInvested));

        return Task.FromResult(Result.Ok(breakdown.ToDto()));
    }

    private static ValidationError? Validate(CalculatePropertyEquityRequest request)
    {
        if (request.CurrentValue <= 0m)
        {
            return new ValidationError("Current property value must be greater than zero.");
        }

        if (request.OutstandingMortgage < 0m)
        {
            return new ValidationError("Outstanding mortgage cannot be negative.");
        }

        if (request.PurchasePrice is < 0m)
        {
            return new ValidationError("Purchase price cannot be negative.");
        }

        if (request.Deposit is < 0m)
        {
            return new ValidationError("Deposit cannot be negative.");
        }

        if (request.ExtraInvested is < 0m)
        {
            return new ValidationError("Extra cash invested cannot be negative.");
        }

        return null;
    }
}
