using ProjectionApp.Application.Property;

namespace ProjectionApp.Tests.Application;

public class PropertyEquityServiceTests
{
    private readonly PropertyEquityService _service = new();

    [Fact]
    public async Task CalculateAsync_TypicalHome_ReturnsDomainBreakdown()
    {
        var outcome = await _service.CalculateAsync(new CalculatePropertyEquityRequest(
            CurrentValue: 350_000m,
            OutstandingMortgage: 210_000m));

        Assert.True(outcome.IsSuccess);
        var result = outcome.Value;
        Assert.Equal(140_000m, result.Equity);
        Assert.Equal(60.0m, result.LoanToValuePercent);
        Assert.Equal(40.0m, result.OwnershipPercent);
        Assert.False(result.IsNegativeEquity);
    }

    [Fact]
    public async Task CalculateAsync_WithCashIn_ComparesEquityToInvestment()
    {
        var outcome = await _service.CalculateAsync(new CalculatePropertyEquityRequest(
            CurrentValue: 280_000m,
            OutstandingMortgage: 210_000m,
            PurchasePrice: 250_000m,
            Deposit: 40_000m,
            ExtraInvested: 10_000m));

        Assert.True(outcome.IsSuccess);
        var result = outcome.Value;
        Assert.Equal(70_000m, result.Equity);
        Assert.Equal(50_000m, result.TotalCashInvested);
        Assert.Equal(20_000m, result.EquityVersusCashInvested);
        Assert.Equal(30_000m, result.ValueChangeSincePurchase);
    }

    [Fact]
    public async Task CalculateAsync_FailsWhenRequestMissing()
    {
        var outcome = await _service.CalculateAsync(null);

        Assert.True(outcome.IsFailed);
        Assert.Contains(
            "Current property value and outstanding mortgage are required.",
            outcome.Errors.Select(error => error.Message));
    }

    [Fact]
    public async Task CalculateAsync_FailsWhenValueIsNotPositive()
    {
        var outcome = await _service.CalculateAsync(new CalculatePropertyEquityRequest(0m, 0m));

        Assert.True(outcome.IsFailed);
        Assert.Contains(
            "Current property value must be greater than zero.",
            outcome.Errors.Select(error => error.Message));
    }

    [Fact]
    public async Task CalculateAsync_FailsWhenMortgageIsNegative()
    {
        var outcome = await _service.CalculateAsync(new CalculatePropertyEquityRequest(200_000m, -1m));

        Assert.True(outcome.IsFailed);
        Assert.Contains(
            "Outstanding mortgage cannot be negative.",
            outcome.Errors.Select(error => error.Message));
    }
}
