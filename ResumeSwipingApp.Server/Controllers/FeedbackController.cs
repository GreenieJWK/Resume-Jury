using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Controllers.Utilities;
using ResumeSwipingApp.Server.Data;
using ResumeSwipingApp.Server.Models;
using System.Collections;
using System.Text.Json;
using static ResumeSwipingApp.Server.Controllers.StatController;

namespace ResumeSwipingApp.Server.Controllers
{
    // DTO class for receiving the data to create a feedback entry.
    // using this instead of linking it as a complete Feedback model due to
    // javascript not having an equivalent data type for TimeSpan.
    // which doesn't matter anymore since we started using numerical types
    // but refactoring this Dto out isn't necessary
    public class FeedbackDto
    {
        public Guid ResumeId { get; set; }
        public bool Opinion { get; set; }
        public int ViewDuration { get; set; }
        public double ViewDistance { get; set; }
    }

    public class UnreadDto
    {
        public List<Guid> UnreadResumes { get; set; } = new List<Guid>();
        public int CountUpdates { get; set; }
    }

    [ApiController]
    [Route("api/feedback")]
    [Authorize]
    public class FeedbackController(AppDbContext dbContext) : ControllerBase
    {
        private readonly AppDbContext _dbContext = dbContext;
        private UserHelper userService = new UserHelper(dbContext);

        // Submit feedback for a resume to the database
        // recieves ResumeID, UserID, Toss/Pass, ViewDuration, and ViewDistance, in a FeedbackDto object
        // calculates the Feedback's ViewingDuration using the ViewStart and ViewEnd timestamps
        // creates a Feedback entry to hold this data in the database
        // TODO: add UserID to the Feedback creation when user logins are integrated
        //       add ResumeID after finding out if that's test-able in this version of the project
        [HttpPost("submit")]
        public async Task<IActionResult> Submit([FromBody] FeedbackDto data, CancellationToken cancellationToken)
        {
            //var user = await _dbContext.Users
            //    .SingleOrDefaultAsync(u => u.Id == DevDataSeeder.TestUserId, cancellationToken);

            //if (user is null)
            //{
            //    return Problem(
            //        detail: "Test user was not found. Ensure DevDataSeeder runs in Development.",
            //        statusCode: StatusCodes.Status500InternalServerError);
            //}

            // get Id of the user
            var uid = userService.FindUser(User);
            if (uid == null || uid == Guid.Empty)
            {
                // this check is almost definitely going to be changed when guests are implemented
                Console.WriteLine("no user logged in, using seed account until guests are implemented");
                var user = await _dbContext.Users
                .SingleOrDefaultAsync(u => u.Id == DevDataSeeder.TestUserId, cancellationToken);

                if (user is null)
                {
                    return Problem(
                        detail: "Shared development user was not found. Ensure DevDataSeeder runs in Development.",
                        statusCode: StatusCodes.Status500InternalServerError);
                }
                uid = user.Id;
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
                JudgingUserId = uid,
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

        // Reset user's feedback history to allow rejudging resumes
        [HttpPost("reset")]
        public async Task<IActionResult> ResetFeedbackHistory(CancellationToken cancellationToken)
        {
            var userId = userService.FindUser(User);
            if (userId == null || userId == Guid.Empty)
            {
                return Unauthorized("User not authenticated.");
            }

            var feedbacksToReset = await _dbContext.Feedbacks
                .Where(f => f.JudgingUserId == userId)
                .ToListAsync(cancellationToken);

            foreach (var feedback in feedbacksToReset)
            {
                feedback.JudgingUserId = null;
            }

            await _dbContext.SaveChangesAsync(cancellationToken);

            return Ok(new { feedbacksCleared = feedbacksToReset.Count });
        }

        /*
         * Function : GetCountUnreadFeedback
         * Description : Used to check if a new feedback has come in. Returns the number of new feedbacks since the user last checked.
         */
        [HttpGet("countunread/")]
        [Authorize]
        public async Task<IActionResult> GetCountUnreadFeedback(CancellationToken cancellationToken)
        {
            //int result = 0;
            Guid? userId = userService.FindUser(User);
            if (userId != null || userId != Guid.Empty)
            {
                User user = _dbContext.Users.First(u => u.Id == userId);
                var usersResumes = _dbContext.Resumes.Where(r => r.UserId == userId).ToListAsync().Result;
                List<Guid> resumeIds = new List<Guid>();

                foreach (Resume resume in usersResumes)
                {
                    resumeIds.Add(resume.Id);
                }

                int countUpdates = _dbContext.Feedbacks.Count(f => f.CreatedAt > user.LastResumesView && resumeIds.Contains(f.ResumeId));
                var updatedResumeList = _dbContext.Resumes.Where(r => r.Feedbacks.Any(r => r.CreatedAt > user.LastResumesView) && r.UserId == user.Id).Select(r => r.Id).ToList();
                UnreadDto unreadObj = new UnreadDto
                {
                    UnreadResumes = updatedResumeList,
                    CountUpdates = countUpdates > 0 ? countUpdates : 0
                };

                return Ok(unreadObj);
                //result = countUpdates > 0 ? countUpdates : 0;
            }
            else
            {
                return BadRequest("userId was null");
            }
            //return Ok(result);
        }

        [HttpGet("getUpdates/")]
        [Authorize]
        public async Task<IActionResult> GetUpdates(CancellationToken cancellationToken)
        {
            Guid? userId = userService.FindUser(User);
            if (userId != null)
            {
                User user = _dbContext.Users.First(u => u.Id == userId);
                var updatedResumeList = _dbContext.Resumes.Where(r => r.Feedbacks.Any(r => r.CreatedAt > user.LastResumesView) && r.UserId == user.Id).Select(r => r.Id).ToList();
                return Ok(updatedResumeList);
            }
            else
            {
                return BadRequest("userId was null");
            }
        }
    }
}
