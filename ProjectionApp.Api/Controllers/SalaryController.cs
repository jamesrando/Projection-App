using FluentResults.Extensions.AspNetCore;
using Microsoft.AspNetCore.Mvc;
using ProjectionApp.Application.Salary;

namespace ProjectionApp.Api.Controllers;

[ApiController]
[Route("api/salary")]
public class SalaryController(ISalaryService salaryService) : ControllerBase
{
    [HttpPost("take-home")]
    public Task<ActionResult> CalculateTakeHome([FromBody] CalculateTakeHomeRequest? request, CancellationToken ct)
    {
        return salaryService.CalculateTakeHomeAsync(request, ct).ToActionResult();
    }
}
