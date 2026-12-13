namespace ProjectionApp.Application.Property;

public sealed record PropertyEquityResultDto(
    decimal CurrentValue,
    decimal OutstandingMortgage,
    decimal Equity,
    decimal LoanToValuePercent,
    decimal OwnershipPercent,
    bool IsNegativeEquity,
    decimal? PurchasePrice,
    decimal? Deposit,
    decimal? ExtraInvested,
    decimal? TotalCashInvested,
    decimal? EquityVersusCashInvested,
    decimal? ValueChangeSincePurchase);
