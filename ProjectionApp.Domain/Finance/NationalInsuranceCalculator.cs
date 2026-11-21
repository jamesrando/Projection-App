namespace ProjectionApp.Domain.Finance;

public static class NationalInsuranceCalculator
{
    private const decimal WeeklyPrimaryThreshold = 242m;
    private const decimal WeeklyUpperEarningsLimit = 967m;
    private const decimal MonthlyPrimaryThreshold = 1_048m;
    private const decimal MonthlyUpperEarningsLimit = 4_189m;
    private const decimal MainRate = 0.08m;
    private const decimal AdditionalRate = 0.02m;

    public static decimal CalculateAnnual(decimal annualNiPay, PayFrequency frequency)
    {
        var (periodsPerYear, periodPay) = SplitPayAcrossPeriods(annualNiPay, frequency);
        if (periodsPerYear == 0 || periodPay <= 0m)
        {
            return 0m;
        }

        var (pt, uel) = ThresholdsForFrequency(frequency);
        var total = 0m;

        for (var i = 0; i < periodsPerYear; i++)
        {
            total += CalculatePeriodNi(periodPay, pt, uel);
        }

        return RoundPence(total);
    }

    private static decimal CalculatePeriodNi(decimal periodPay, decimal pt, decimal uel)
    {
        if (periodPay <= pt)
        {
            return 0m;
        }

        var mainBand = Math.Min(periodPay, uel) - pt;
        var additionalBand = Math.Max(0m, periodPay - uel);
        return RoundPence((mainBand * MainRate) + (additionalBand * AdditionalRate));
    }

    private static (decimal Pt, decimal Uel) ThresholdsForFrequency(PayFrequency frequency) =>
        frequency switch
        {
            PayFrequency.Monthly => (MonthlyPrimaryThreshold, MonthlyUpperEarningsLimit),
            PayFrequency.Annually => (MonthlyPrimaryThreshold * 12m, MonthlyUpperEarningsLimit * 12m),
            PayFrequency.FourWeekly => (WeeklyPrimaryThreshold * 4m, WeeklyUpperEarningsLimit * 4m),
            PayFrequency.Weekly => (WeeklyPrimaryThreshold, WeeklyUpperEarningsLimit),
            _ => (MonthlyPrimaryThreshold, MonthlyUpperEarningsLimit),
        };

    private static (int PeriodsPerYear, decimal PeriodPay) SplitPayAcrossPeriods(
        decimal annualPay,
        PayFrequency frequency)
    {
        if (annualPay <= 0m)
        {
            return (0, 0m);
        }

        return frequency switch
        {
            PayFrequency.Monthly => (12, RoundPence(annualPay / 12m)),
            PayFrequency.Weekly => (52, RoundPence(annualPay / 52m)),
            PayFrequency.FourWeekly => (13, RoundPence(annualPay / 13m)),
            PayFrequency.Annually => (1, RoundPence(annualPay)),
            _ => (12, RoundPence(annualPay / 12m)),
        };
    }

    private static decimal RoundPence(decimal value) =>
        Math.Round(value, 2, MidpointRounding.AwayFromZero);
}