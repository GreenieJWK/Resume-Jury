using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Data;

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
//  email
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
//  UserId (foreign key to User)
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
// Stored Procedures:
//
//
// These are scope creeps that we can add in the future if we have time:
// Industry
// JobRole
// JobLevel
// PointOfInterest

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

// Configure DbContext with SQL Server
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

var app = builder.Build();

app.UseDefaultFiles();
app.MapStaticAssets();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.MapFallbackToFile("/index.html");

app.Run();
