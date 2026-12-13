using ProjectionApp.Domain.Finance;

namespace ProjectionApp.Tests.Domain;

public class PropertyEquityCalculatorTests
{
    [Fact]
    public void Calculate_TypicalHome_SplitsEquityAndMortgage()
    {
        var result = PropertyEquityCalculator.Calculate(new PropertyEquityInput(
            CurrentValue: 350_000m,
            OutstandingMortgage: 210_000m));

        Assert.Equal(140_000m, result.Equity);
        Assert.Equal(60.0m, result.LoanToValuePercent);
        Assert.Equal(40.0m, result.OwnershipPercent);
        Assert.False(result.IsNegativeEquity);
        Assert.Null(result.TotalCashInvested);
        Assert.Null(result.ValueChangeSincePurchase);
    }

    [Fact]
    public void Calculate_WithCashIn_ComparesEquityToWhatYouPutIn()
    {
        var result = PropertyEquityCalculator.Calculate(new PropertyEquityInput(
            CurrentValue: 280_000m,
            OutstandingMortgage: 210_000m,
            PurchasePrice: 250_000m,
            Deposit: 40_000m,
            ExtraInvested: 10_000m));

        Assert.Equal(70_000m, result.Equity);
        Assert.Equal(75.0m, result.LoanToValuePercent);
        Assert.Equal(25.0m, result.OwnershipPercent);
        Assert.Equal(50_000m, result.TotalCashInvested);
        Assert.Equal(20_000m, result.EquityVersusCashInvested);
        Assert.Equal(30_000m, result.ValueChangeSincePurchase);
    }

    [Fact]
    public void Calculate_OwnedOutright_IsFullEquity()
    {
        var result = PropertyEquityCalculator.Calculate(new PropertyEquityInput(
            CurrentValue: 400_000m,
            OutstandingMortgage: 0m));

        Assert.Equal(400_000m, result.Equity);
        Assert.Equal(0.0m, result.LoanToValuePercent);
        Assert.Equal(100.0m, result.OwnershipPercent);
        Assert.False(result.IsNegativeEquity);
    }

    [Fact]
    public void Calculate_MortgageExceedsValue_IsNegativeEquity()
    {
        var result = PropertyEquityCalculator.Calculate(new PropertyEquityInput(
            CurrentValue: 180_000m,
            OutstandingMortgage: 200_000m,
            Deposit: 20_000m));

        Assert.Equal(-20_000m, result.Equity);
        Assert.True(result.IsNegativeEquity);
        Assert.Equal(111.1m, result.LoanToValuePercent);
        Assert.Equal(0.0m, result.OwnershipPercent);
        Assert.Equal(-40_000m, result.EquityVersusCashInvested);
    }

    [Fact]
    public void Calculate_OnlyDeposit_TreatsThatAsCashIn()
    {
        var result = PropertyEquityCalculator.Calculate(new PropertyEquityInput(
            CurrentValue: 300_000m,
            OutstandingMortgage: 240_000m,
            Deposit: 60_000m));

        Assert.Equal(60_000m, result.TotalCashInvested);
        Assert.Equal(0m, result.EquityVersusCashInvested);
    }

    [Fact]
    public void Calculate_RejectsNonPositiveValue()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() =>
            PropertyEquityCalculator.Calculate(new PropertyEquityInput(0m, 0m)));
    }

    [Fact]
    public void Calculate_RejectsNegativeMortgage()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() =>
            PropertyEquityCalculator.Calculate(new PropertyEquityInput(200_000m, -1m)));
    }
}
