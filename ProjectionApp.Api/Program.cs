using System.Text.Json.Serialization;
using FluentResults.Extensions.AspNetCore;
using ProjectionApp.Api.Results;
using ProjectionApp.Application;
using ProjectionApp.Infrastructure;

AspNetCoreResult.Setup(config =>
    config.DefaultProfile = new ProjectionAppResultEndpointProfile());

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services
    .AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.Converters.Add(
            new JsonStringEnumConverter(System.Text.Json.JsonNamingPolicy.CamelCase));
    });
builder.Services.AddApplication();
builder.Services.AddInfrastructure(Path.Combine(builder.Environment.ContentRootPath, "data"));
builder.Services.AddCors(options =>
{
    options.AddPolicy("Development", policy =>
        policy.WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod());
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseCors("Development");
    app.MapOpenApi();
}

var listenUrls = app.Configuration["ASPNETCORE_URLS"] ?? string.Empty;
var httpsConfigured = listenUrls.Contains("https://", StringComparison.OrdinalIgnoreCase)
    || !string.IsNullOrEmpty(app.Configuration["ASPNETCORE_HTTPS_PORTS"]);
if (httpsConfigured)
{
    app.UseHttpsRedirection();
}

var clientIndex = Path.Combine(app.Environment.ContentRootPath, "wwwroot", "index.html");
var serveClient = File.Exists(clientIndex);
if (serveClient)
{
    app.UseDefaultFiles();
    app.UseStaticFiles();
}

app.MapControllers();

if (serveClient)
{
    app.MapFallbackToFile("index.html");
}

app.Run();
