using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Data;
using ResumeSwipingApp.Server.Services;
using System.Reflection;

// Server Design:
// There will be two sections: client-facing and database-facing.
// Client-facing:
// Theese are the features the server need to perform for the client:
// 
//
// Database Design:
// These are what the server needs to perform its tasks:
//
// Entities:
//
// User
//  Id
//  Email
//  GoogleSub
//
// Resume
//  Id
//  FileName
//  ContentType
//  Size
//  Data
//  UploadedAt
//  UserId (foreign key to User)
//  
// Feedback
//  Id
//  ResumeId (foreign key to Resume)
//  JudgingUserId (foreign key to User)
//  IsLiked
//  ViewingDuration
//  ViewingDistance
//  CreatedAt
//  
// LoginToken
//  Id
//  Value
//  CreatedAt
//  ExpiresAt
//  Description
//  UserId (foreign key to User)
//
// Stored Procedures/Functions that server needs to perform that are not simple CRUD operations:
// Total view of a resume.
// Total likes of a resume.
// Total dislikes of a resume.
// Average viewing duration of a resume.
// Average viewing distance of a resume.
// All resumes uploaded by a user.
// A list of resumes (from one user) with their feedback summary (likes, dislikes, average viewing duration, average viewing distance).
// A resume that a user has not given feedback on yet.
// Upload a resume by a user.
//  Note: using Feedback to determine unviewed resumes would mean the user won't be able to give multiple feedback on the same resume.
//
// These are scope creeps that we can add in the future if we have time:
// Industry
// JobRole
// JobLevel
// PointOfInterest

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Cookie authentication scheme used by AuthController when calling HttpContext.SignInAsync.
// Client posts Google ID token to /api/auth/google-sign-in.
// Server validates token and issues auth cookie.
// Browser sends cookie automatically on later API calls (with credentials: "include").
// UseAuthentication() reads cookie and builds HttpContext.User.
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        // __Host- prefix hardens cookie scope: Secure + Path=/ + no Domain.
        options.Cookie.Name = "__Host-ResumeSwipingAuth";

        // HttpOnly prevents JavaScript access; mitigates token theft via XSS.
        options.Cookie.HttpOnly = true;

        // Always require HTTPS for auth cookie transport.
        options.Cookie.SecurePolicy = CookieSecurePolicy.Always;

        // Strict to ensure only sent in first-party context; mitigates CSRF risks.
        options.Cookie.SameSite = SameSiteMode.Strict;

        // Extends expiration during active use.
        options.SlidingExpiration = true;

        options.Events = new CookieAuthenticationEvents
        {
            // For APIs, return status codes instead of redirecting to login pages.
            OnRedirectToLogin = context =>
            {
                if (context.Request.Path.StartsWithSegments("/api"))
                {
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    return Task.CompletedTask;
                }

                context.Response.Redirect(context.RedirectUri);
                return Task.CompletedTask;
            },
            OnRedirectToAccessDenied = context =>
            {
                if (context.Request.Path.StartsWithSegments("/api"))
                {
                    context.Response.StatusCode = StatusCodes.Status403Forbidden;
                    return Task.CompletedTask;
                }

                context.Response.Redirect(context.RedirectUri);
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

// Detect build-time OpenAPI document generation host.
var isBuildTimeOpenApiGeneration =
    string.Equals(
        Assembly.GetEntryAssembly()?.GetName().Name,
        "GetDocument.Insider",
        StringComparison.Ordinal);

// Configure DbContext with SQL Server
builder.Services.AddDbContext<AppDbContext>((sp, options) =>
{
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection"),
        sql => sql.EnableRetryOnFailure(
            maxRetryCount: 5,
            maxRetryDelay: TimeSpan.FromSeconds(10),
            errorNumbersToAdd: null));

    options.AddInterceptors(new DeleteUserInterceptor());
});

builder.Services.AddScoped<NocClassificationSearchService>(); // Register the NOC classification search service

var app = builder.Build();

app.UseDefaultFiles();
app.MapStaticAssets();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.MapFallbackToFile("/index.html");

// Adding seed data after app creation, before app.Run()
if (app.Environment.IsDevelopment())
// Skip DB migration/seed during build-time OpenAPI generation.
//if (!isBuildTimeOpenApiGeneration)
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.MigrateAsync();
    await NocCsvImporter.ImportAsync(db);
    await DevDataSeeder.SeedAsync(db);
}

app.Run();
