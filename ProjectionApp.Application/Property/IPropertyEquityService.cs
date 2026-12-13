using FluentResults;

namespace ProjectionApp.Application.Property;

public interface IPropertyEquityService
{
    Task<Result<PropertyEquityResultDto>> CalculateAsync(
        CalculatePropertyEquityRequest? request,
        CancellationToken cancellationToken = default);
}
