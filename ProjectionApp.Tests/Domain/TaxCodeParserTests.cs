using ProjectionApp.Domain.Finance;

namespace ProjectionApp.Tests.Domain;

public class TaxCodeParserTests
{
    [Fact]
    public void TryParse_DefaultsTo1257L()
    {
        Assert.True(TaxCodeParser.TryParse(null, out var info, out _));
        Assert.Equal("1257L", info.Code);
        Assert.Equal(12_570m, info.Allowance);
    }

    [Theory]
    [InlineData("1257L", 12_570)]
    [InlineData("1100L", 11_000)]
    [InlineData("0T", 0)]
    public void TryParse_ParsesSupportedCodes(string code, decimal allowance)
    {
        Assert.True(TaxCodeParser.TryParse(code, out var info, out var error), error);
        Assert.Equal(allowance, info.Allowance);
    }

    [Fact]
    public void TryParse_BR_UsesBasicRateKind()
    {
        Assert.True(TaxCodeParser.TryParse("BR", out var info, out _));
        Assert.Equal(TaxCodeKind.BasicRate, info.Kind);
    }

    [Theory]
    [InlineData("1257L W1")]
    [InlineData("K125")]
    [InlineData("S1257L")]
    public void TryParse_RejectsUnsupportedCodes(string code)
    {
        Assert.False(TaxCodeParser.TryParse(code, out _, out var error));
        Assert.NotNull(error);
    }
}