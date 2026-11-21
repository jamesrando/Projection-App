namespace ProjectionApp.Domain.Finance;

public static class TakeHomeTax
{
    public const string TaxYear = "2026/27";

    private const decimal PersonalAllowanceTaperStart = 100_000m;
    private const decimal BasicRateTaxableLimit = 37_700m;
    private const decimal AdditionalRateTaxableThreshold = 125_140m;

    public static decimal CalculateIncomeTax(
        decimal taxableAnnualPay,
        TaxCodeInfo taxCode,
        decimal adjustedNetIncomeForTaper)
    {
        if (taxableAnnualPay <= 0m)
        {
            return 0m;
        }

        if (taxCode.Kind == TaxCodeKind.BasicRate)
        {
            return RoundPence(taxableAnnualPay * 0.20m);
        }

        var allowance = EffectivePersonalAllowance(taxCode.Allowance, adjustedNetIncomeForTaper);
        var taxableIncome = Math.Max(0m, taxableAnnualPay - allowance);

        var basicRateTax = Math.Min(taxableIncome, BasicRateTaxableLimit) * 0.20m;
        var higherRateTaxable = Math.Min(
            Math.Max(0m, taxableIncome - BasicRateTaxableLimit),
            AdditionalRateTaxableThreshold - BasicRateTaxableLimit);
        var higherRateTax = higherRateTaxable * 0.40m;
        var additionalRateTax = Math.Max(0m, taxableIncome - AdditionalRateTaxableThreshold) * 0.45m;

        return RoundPence(basicRateTax + higherRateTax + additionalRateTax);
    }

    public static decimal RoundPence(decimal value) =>
        Math.Round(value, 2, MidpointRounding.AwayFromZero);

    private static decimal EffectivePersonalAllowance(decimal codeAllowance, decimal adjustedNetIncome)
    {
        if (adjustedNetIncome <= PersonalAllowanceTaperStart)
        {
            return codeAllowance;
        }

        var statutoryReduction = (adjustedNetIncome - PersonalAllowanceTaperStart) / 2m;
        return Math.Max(0m, codeAllowance - statutoryReduction);
    }
}