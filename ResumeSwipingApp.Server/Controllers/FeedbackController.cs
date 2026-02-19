using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Data;
using ResumeSwipingApp.Server.Models;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace ResumeSwipingApp.Server.Controllers
{
    // DTO class for recieving the data to create a feedback entry.
    // using this instead of linking it as a complete Feedback model due to
    // javascript not having an equivalent data type for TimeSpan.
    // TODO: add UserID as a member of this class when user logins are integrated
    public class FeedbackDto
    {
        //public string ResumeID { get; set; }
        public bool Opinion { get; set; }
        public DateTime ViewStart { get; set; }
        public DateTime ViewEnd { get; set; }
        public double ViewDistance { get; set; }
    }

    [ApiController]
    [Route("api/feedback")]
    public class FeedbackController(AppDbContext dbContext) : ControllerBase
    {
        private readonly AppDbContext _dbContext = dbContext;

        // Submit feedback for a resume to the database
        // recieves ResumeID, UserID, Toss/Pass, ViewStart, ViewEnd, and ViewDistance, in a FeedbackDto object
        // calculates the Feedback's ViewingDuration using the ViewStart and ViewEnd timestamps
        // creates a Feedback entry to hold this data in the database
        // TODO: add UserID to the Feedback creation when user logins are integrated
        //       add ResumeID after finding out if that's test-able in this version of the project
        [HttpPost("submit/")]
        public async Task<IActionResult> Submit([FromBody]FeedbackDto data, CancellationToken cancellationToken)
        {
            // get TimeSpan for the viewing duration, using the ViewStart and ViewEnd timestamps sent
            TimeSpan viewDuration = data.ViewEnd - data.ViewStart;

            //var user = new User { Id = Guid.Empty };
            //_dbContext.Users.Add(user);
            //await _dbContext.SaveChangesAsync(cancellationToken);
            var user = await _dbContext.Users
                .SingleAsync(cancellationToken);
            var resume = await _dbContext.Resumes
                .SingleAsync(cancellationToken);

            var entity = new Feedback
            {
                Id = Guid.NewGuid(),
                ResumeId = resume.Id,
                IsLiked = data.Opinion,
                ViewingDuration = viewDuration,
                ViewingDistance = data.ViewDistance,
                CreatedAt = DateTimeOffset.UtcNow
            };

            Console.WriteLine(JsonSerializer.Serialize(entity));
            _dbContext.Feedbacks.Add(entity);
            await _dbContext.SaveChangesAsync(cancellationToken);

            return Ok(new { entity.Id });
        }

        // temporary api route for testing grabbing the Feedback from the database
        [HttpGet("getTest/")]
        public async Task<IActionResult> GetTest(CancellationToken cancellationToken)
        {
            
            var feedback = await _dbContext.Feedbacks
                .SingleAsync(cancellationToken);
            var result = JsonSerializer.Serialize(feedback);
            Console.WriteLine(result);
            return Ok(result);
        }
    }
}
