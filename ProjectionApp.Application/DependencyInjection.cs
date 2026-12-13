using Microsoft.Extensions.DependencyInjection;
using ProjectionApp.Application.Goals;
using ProjectionApp.Application.Profiles;
using ProjectionApp.Application.Property;
using ProjectionApp.Application.Salary;

namespace ProjectionApp.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IProfileService, ProfileService>();
        services.AddScoped<IGoalService, GoalService>();
        services.AddScoped<ISalaryService, SalaryService>();
        services.AddScoped<IPropertyEquityService, PropertyEquityService>();
        return services;
    }
}
