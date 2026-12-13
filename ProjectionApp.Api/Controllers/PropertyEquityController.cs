using FluentResults.Extensions.AspNetCore;
using Microsoft.AspNetCore.Mvc;
using ProjectionApp.Application.Property;

namespace ProjectionApp.Api.Controllers;

[ApiController]
[Route("api/property-equity")]
public class PropertyEquityController(IPropertyEquityService propertyEquityService) : ControllerBase
{
    [HttpPost]
    public Task<ActionResult> Calculate(
        [FromBody] CalculatePropertyEquityRequest? request,
        CancellationToken ct)
    {
        return propertyEquityService.CalculateAsync(request, ct).ToActionResult();
    }
}
