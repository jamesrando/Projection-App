namespace ProjectionApp.Domain.Finance;

public sealed record PropertyEquityInput(
    decimal CurrentValue,
    decimal OutstandingMortgage,
    decimal? PurchasePrice = null,
    decimal? Deposit = null,
    decimal? ExtraInvested = null);
