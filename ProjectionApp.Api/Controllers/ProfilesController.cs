using FluentResults.Extensions.AspNetCore;
using Microsoft.AspNetCore.Mvc;
using ProjectionApp.Application.Profiles;

namespace ProjectionApp.Api.Controllers;

[ApiController]
[Route("api/profile")]
public class ProfilesController(IProfileService profileService) : ControllerBase
{
    [HttpGet]
    public Task<ActionResult> Get(CancellationToken ct)
    {
        return profileService.GetAsync(ct).ToActionResult();
    }

    [HttpPut]
    public Task<ActionResult> Save([FromBody] SaveUserProfileRequest request,CancellationToken ct)
    {
        return profileService.SaveAsync(request, ct).ToActionResult();
    }       
}
