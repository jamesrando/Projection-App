namespace ProjectionApp.Domain.Finance;

public static class StudentLoanCalculator
{
    private const decimal UndergraduateRate = 0.09m;
    private const decimal PostgraduateRate = 0.06m;

    public static decimal CalculateAnnual(
        decimal annualPay,
        PayFrequency frequency,
        StudentLoanPlan plan,
        bool hasPostgraduateLoan)
    {
        var undergrad = plan == StudentLoanPlan.None
            ? 0m
            : CalculatePlanAnnual(annualPay, frequency, plan, UndergraduateRate);

        var postgrad = hasPostgraduateLoan
            ? CalculatePlanAnnual(annualPay, frequency, StudentLoanPlan.None, PostgraduateRate, isPostgraduate: true)
            : 0m;

        return RoundPence(undergrad + postgrad);
    }

    private static decimal CalculatePlanAnnual(
        decimal annualPay,
        PayFrequency frequency,
        StudentLoanPlan plan,
        decimal rate,
        bool isPostgraduate = false)
    {
        var threshold = ThresholdFor(plan, frequency, isPostgraduate);
        var periodPay = PeriodPay(annualPay, frequency);
        var periods = PeriodsPerYear(frequency);

        if (periodPay <= 0m || periods == 0)
        {
            return 0m;
        }

        var total = 0m;
        for (var i = 0; i < periods; i++)
        {
            var excess = Math.Max(0m, periodPay - threshold);
            total += RoundPence(excess * rate);
        }

        return RoundPence(total);
    }

    private static decimal ThresholdFor(StudentLoanPlan plan, PayFrequency frequency, bool isPostgraduate)
    {
        var (annual, monthly, weekly) = isPostgraduate
            ? (21_000m, 1_750m, 403.84m)
            : plan switch
            {
                StudentLoanPlan.Plan1 => (26_900m, 2_241.66m, 517.30m),
                StudentLoanPlan.Plan2 => (29_385m, 2_448.75m, 565.09m),
                StudentLoanPlan.Plan4 => (33_795m, 2_816.25m, 649.90m),
                StudentLoanPlan.Plan5 => (25_000m, 2_083.33m, 480.76m),
                _ => (0m, 0m, 0m),
            };

        return frequency switch
        {
            PayFrequency.Monthly => monthly,
            PayFrequency.Weekly => weekly,
            PayFrequency.FourWeekly => weekly * 4m,
            PayFrequency.Annually => annual,
            _ => monthly,
        };
    }

    private static int PeriodsPerYear(PayFrequency frequency) =>
        frequency switch
        {
            PayFrequency.Monthly => 12,
            PayFrequency.Weekly => 52,
            PayFrequency.FourWeekly => 13,
            PayFrequency.Annually => 1,
            _ => 12,
        };

    private static decimal PeriodPay(decimal annualPay, PayFrequency frequency)
    {
        var periods = PeriodsPerYear(frequency);
        return periods == 0 ? 0m : RoundPence(annualPay / periods);
    }

    private static decimal RoundPence(decimal value) =>
        Math.Round(value, 2, MidpointRounding.AwayFromZero);
}