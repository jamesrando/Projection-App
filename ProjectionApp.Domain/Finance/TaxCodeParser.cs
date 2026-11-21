namespace ProjectionApp.Domain.Finance;

public static class TaxCodeParser
{
    public const string DefaultTaxCode = "1257L";

    public static bool TryParse(string? taxCode, out TaxCodeInfo info, out string? error)
    {
        info = default!;
        error = null;

        var normalized = Normalize(taxCode, out var rejectedReason);
        if (rejectedReason is not null)
        {
            error = rejectedReason;
            return false;
        }

        if (normalized is null)
        {
            info = new TaxCodeInfo(DefaultTaxCode, 12_570m, TaxCodeKind.Standard);
            return true;
        }

        if (string.Equals(normalized, "0T", StringComparison.OrdinalIgnoreCase))
        {
            info = new TaxCodeInfo("0T", 0m, TaxCodeKind.Standard);
            return true;
        }

        if (string.Equals(normalized, "BR", StringComparison.OrdinalIgnoreCase))
        {
            info = new TaxCodeInfo("BR", 0m, TaxCodeKind.BasicRate);
            return true;
        }

        if (normalized.Length >= 2 &&
            normalized[^1] == 'L' &&
            decimal.TryParse(normalized[..^1], out var digits))
        {
            info = new TaxCodeInfo(normalized, digits * 10m, TaxCodeKind.Standard);
            return true;
        }

        error = "Tax code is not supported. Use a standard code such as 1257L, 0T, or BR.";
        return false;
    }

    private static string? Normalize(string? taxCode, out string? rejectedReason)
    {
        rejectedReason = null;

        if (string.IsNullOrWhiteSpace(taxCode))
        {
            return null;
        }

        var trimmed = taxCode.Trim().ToUpperInvariant();

        if (trimmed.Contains('K') ||
            trimmed.StartsWith('S') ||
            trimmed.StartsWith('C') ||
            trimmed.Contains("W1", StringComparison.Ordinal) ||
            trimmed.Contains("M1", StringComparison.Ordinal) ||
            trimmed.EndsWith('X'))
        {
            rejectedReason = "Tax code is not supported. Use a standard code such as 1257L, 0T, or BR.";
            return trimmed;
        }

        return trimmed;
    }
}

public enum TaxCodeKind
{
    Standard,
    BasicRate,
}

public sealed record TaxCodeInfo(string Code, decimal Allowance, TaxCodeKind Kind);