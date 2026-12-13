namespace ProjectionApp.Domain.Finance;

public static class BudgetSplitter
{
    public static BudgetSplit Split(decimal netAnnual) => Split(netAnnual, 50m, 30m, 20m);

    public static BudgetSplit Split(decimal netAnnual, decimal needsPercent, decimal wantsPercent, decimal savingsPercent)
    {
        if (needsPercent < 0m || wantsPercent < 0m || savingsPercent < 0m)
        {
            throw new ArgumentOutOfRangeException(nameof(needsPercent), "Budget split percentages cannot be negative.");
        }

        if (needsPercent + wantsPercent + savingsPercent != 100m)
        {
            throw new ArgumentException("Budget split percentages must sum to 100.", nameof(needsPercent));
        }

        var needsShare = needsPercent / 100m;
        var wantsShare = wantsPercent / 100m;

        var needsAnnual = RoundPence(netAnnual * needsShare);
        var wantsAnnual = RoundPence(netAnnual * wantsShare);
        var savingsAnnual = RoundPence(netAnnual - needsAnnual - wantsAnnual);

        return new BudgetSplit(
            Needs: CreateCategory(needsPercent, needsAnnual),
            Wants: CreateCategory(wantsPercent, wantsAnnual),
            Savings: CreateCategory(savingsPercent, savingsAnnual));
    }

    private static BudgetCategory CreateCategory(decimal percent, decimal annual) =>
        new(
            Percent: percent,
            Annual: annual,
            Monthly: RoundPence(annual / 12m));

    private static decimal RoundPence(decimal value) =>
        Math.Round(value, 2, MidpointRounding.AwayFromZero);
}
