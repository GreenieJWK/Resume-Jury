using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Data;
using ResumeSwipingApp.Server.Models;
using System;
using System.Text.Json;

namespace ResumeSwipingApp.Server.Controllers
{
    // DTO class for receiving the data to create a feedback entry.
    // using this instead of linking it as a complete Feedback model due to
    // javascript not having an equivalent data type for TimeSpan.
    // TODO: add UserID as a member of this class when user logins are integrated
    public class FeedbackDto
    {
        public Guid ResumeId { get; set; }
        public bool Opinion { get; set; }
        public int ViewDuration { get; set; }
        public double ViewDistance { get; set; }
    }

    [ApiController]
    [Route("api/feedback")]
    public class FeedbackController(AppDbContext dbContext) : ControllerBase
    {
        private readonly AppDbContext _dbContext = dbContext;

        // Submit feedback for a resume to the database
        // recieves ResumeID, UserID, Toss/Pass, ViewDuration, and ViewDistance, in a FeedbackDto object
        // calculates the Feedback's ViewingDuration using the ViewStart and ViewEnd timestamps
        // creates a Feedback entry to hold this data in the database
        // TODO: add UserID to the Feedback creation when user logins are integrated
        //       add ResumeID after finding out if that's test-able in this version of the project
        [HttpPost("submit")]
        public async Task<IActionResult> Submit([FromBody] FeedbackDto data, CancellationToken cancellationToken)
        {
            var user = await _dbContext.Users
                .SingleOrDefaultAsync(u => u.Id == DevDataSeeder.TestUserId, cancellationToken);

            if (user is null)
            {
                return Problem(
                    detail: "Test user was not found. Ensure DevDataSeeder runs in Development.",
                    statusCode: StatusCodes.Status500InternalServerError);
            }

            var resumeExists = await _dbContext.Resumes
                .AnyAsync(r => r.Id == data.ResumeId, cancellationToken);

            if (!resumeExists)
            {
                return BadRequest("Invalid resume id.");
            }

            var entity = new Feedback
            {
                Id = Guid.NewGuid(),
                ResumeId = data.ResumeId,
                JudgingUserId = user.Id,
                IsLiked = data.Opinion,
                ViewingDuration = data.ViewDuration,
                ViewingDistance = data.ViewDistance,
                CreatedAt = DateTimeOffset.UtcNow
            };

            _dbContext.Feedbacks.Add(entity);
            await _dbContext.SaveChangesAsync(cancellationToken);

            return Ok(new { entity.Id });
        }

        // temporary api route for testing grabbing the Feedback from the database
        [HttpGet("getTest")]
        public async Task<IActionResult> GetTest(CancellationToken cancellationToken)
        {
            var feedback = await _dbContext.Feedbacks
                .FirstAsync(cancellationToken);

            var result = JsonSerializer.Serialize(feedback);
            Console.WriteLine(result);
            return Ok(result);
        }

        // temporary api route for easily removing all the records from the Feedbacks table in the database
        // for testing purposes, being used via it's url in a browser
        [HttpGet("wipeTable")]
        public async Task<IActionResult> WipeTable(CancellationToken cancellationToken)
        {
            _dbContext.Database.ExecuteSqlRaw("TRUNCATE TABLE [Feedbacks]");
            return Ok();
        }
    }
}
