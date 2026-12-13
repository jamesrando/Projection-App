namespace ProjectionApp.Domain.Finance;

public sealed record PropertyEquityBreakdown(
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
