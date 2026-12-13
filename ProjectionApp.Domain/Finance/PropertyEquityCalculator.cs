namespace ProjectionApp.Domain.Finance;

public static class PropertyEquityCalculator
{
    public static PropertyEquityBreakdown Calculate(PropertyEquityInput input)
    {
        if (input.CurrentValue <= 0m)
        {
            throw new ArgumentOutOfRangeException(
                nameof(input),
                "Current property value must be greater than zero.");
        }

        if (input.OutstandingMortgage < 0m)
        {
            throw new ArgumentOutOfRangeException(
                nameof(input),
                "Outstanding mortgage cannot be negative.");
        }

        EnsureNonNegative(input.PurchasePrice, nameof(input.PurchasePrice));
        EnsureNonNegative(input.Deposit, nameof(input.Deposit));
        EnsureNonNegative(input.ExtraInvested, nameof(input.ExtraInvested));

        var currentValue = RoundPence(input.CurrentValue);
        var outstandingMortgage = RoundPence(input.OutstandingMortgage);
        var equity = RoundPence(currentValue - outstandingMortgage);
        var isNegativeEquity = equity < 0m;
        var loanToValuePercent = RoundPercent(outstandingMortgage, currentValue);
        var ownershipPercent = isNegativeEquity
            ? 0m
            : RoundPercent(equity, currentValue);

        var hasCashIn = input.Deposit is not null || input.ExtraInvested is not null;
        var totalCashInvested = hasCashIn
            ? RoundPence((input.Deposit ?? 0m) + (input.ExtraInvested ?? 0m))
            : (decimal?)null;
        var equityVersusCashInvested = totalCashInvested is decimal cashIn
            ? RoundPence(equity - cashIn)
            : (decimal?)null;
        var valueChangeSincePurchase = input.PurchasePrice is decimal purchasePrice
            ? RoundPence(currentValue - purchasePrice)
            : (decimal?)null;

        return new PropertyEquityBreakdown(
            CurrentValue: currentValue,
            OutstandingMortgage: outstandingMortgage,
            Equity: equity,
            LoanToValuePercent: loanToValuePercent,
            OwnershipPercent: ownershipPercent,
            IsNegativeEquity: isNegativeEquity,
            PurchasePrice: input.PurchasePrice is decimal price ? RoundPence(price) : null,
            Deposit: input.Deposit is decimal deposit ? RoundPence(deposit) : null,
            ExtraInvested: input.ExtraInvested is decimal extra ? RoundPence(extra) : null,
            TotalCashInvested: totalCashInvested,
            EquityVersusCashInvested: equityVersusCashInvested,
            ValueChangeSincePurchase: valueChangeSincePurchase);
    }

    private static void EnsureNonNegative(decimal? value, string paramName)
    {
        if (value is < 0m)
        {
            throw new ArgumentOutOfRangeException(paramName, "Amount cannot be negative.");
        }
    }

    private static decimal RoundPence(decimal value) =>
        Math.Round(value, 2, MidpointRounding.AwayFromZero);

    private static decimal RoundPercent(decimal amount, decimal total)
    {
        if (total <= 0m)
        {
            return 0m;
        }

        return Math.Round(amount / total * 100m, 1, MidpointRounding.AwayFromZero);
    }
}
