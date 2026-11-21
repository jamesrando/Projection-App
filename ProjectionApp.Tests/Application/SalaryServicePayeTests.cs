using ProjectionApp.Application.Profiles;
using ProjectionApp.Application.Salary;
using ProjectionApp.Domain.Entities;
using ProjectionApp.Domain.Finance;

namespace ProjectionApp.Tests.Application;

public class SalaryServicePayeTests
{
    [Fact]
    public async Task CalculateTakeHomeAsync_UsesDefaultsWhenRequestOmitsPayeFields()
    {
        var repository = new FakeUserProfileRepository(new UserProfile { AnnualSalary = 50_000m });
        var service = new SalaryService(repository);
        var outcome = await service.CalculateTakeHomeAsync(new CalculateTakeHomeRequest(AnnualGrossSalary: 50_000m));
        Assert.True(outcome.IsSuccess);

        var expected = TakeHomeCalculator.Calculate(new TakeHomeInput(50_000m));
        Assert.Equal(expected.NetAnnual, outcome.Value.NetAnnual);
        Assert.Equal(0m, outcome.Value.TaxBreakdown.StudentLoanAnnual);
    }

    [Fact]
    public async Task CalculateTakeHomeAsync_RequestAppliesStudentLoan()
    {
        var repository = new FakeUserProfileRepository(new UserProfile { AnnualSalary = 50_000m });
        var service = new SalaryService(repository);
        var outcome = await service.CalculateTakeHomeAsync(new CalculateTakeHomeRequest(
            AnnualGrossSalary: 50_000m,
            StudentLoanPlan: StudentLoanPlan.Plan2));

        Assert.True(outcome.IsSuccess);
        Assert.True(outcome.Value.TaxBreakdown.StudentLoanAnnual > 0m);
        Assert.Equal(StudentLoanPlan.Plan2, outcome.Value.StudentLoanPlanUsed);
    }

    private sealed class FakeUserProfileRepository(UserProfile? profile) : IUserProfileRepository
    {
        public Task<UserProfile?> GetAsync(CancellationToken cancellationToken = default) =>
            Task.FromResult(profile);

        public Task<UserProfile> SaveAsync(UserProfile updatedProfile, CancellationToken cancellationToken = default) =>
            Task.FromResult(updatedProfile);
    }
}