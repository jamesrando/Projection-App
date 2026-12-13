namespace ProjectionApp.Application.Property;

public sealed record CalculatePropertyEquityRequest(
    decimal CurrentValue,
    decimal OutstandingMortgage,
    decimal? PurchasePrice = null,
    decimal? Deposit = null,
    decimal? ExtraInvested = null);
