using ProjectionApp.Domain.Finance;

namespace ProjectionApp.Application.Property;

internal static class PropertyEquityDtoMapping
{
    public static PropertyEquityResultDto ToDto(this PropertyEquityBreakdown breakdown) =>
        new(
            breakdown.CurrentValue,
            breakdown.OutstandingMortgage,
            breakdown.Equity,
            breakdown.LoanToValuePercent,
            breakdown.OwnershipPercent,
            breakdown.IsNegativeEquity,
            breakdown.PurchasePrice,
            breakdown.Deposit,
            breakdown.ExtraInvested,
            breakdown.TotalCashInvested,
            breakdown.EquityVersusCashInvested,
            breakdown.ValueChangeSincePurchase);
}
