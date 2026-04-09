using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Controllers.Utilities;
using ResumeSwipingApp.Server.Data;
using ResumeSwipingApp.Server.Models;
using System.Text.Json;
using System.Threading;

namespace ResumeSwipingApp.Server.Controllers
{
    [ApiController]
    [Route("api/stats")]
    [Authorize(Roles = "User")]
    public class StatController(AppDbContext dbContext) : ControllerBase
    {
        private readonly AppDbContext _dbContext = dbContext;
        private UserHelper userService = new UserHelper(dbContext);

        // DTO class for holding the calculated statistics of a single Resume
        public class StatDto
        {
            public required Guid ResumeID { get; set; }
            public int ViewTotal { get; set; } = 0;
            public int LikeTotal { get; set; } = 0;
            public int DislikeTotal { get; set; } = 0;
            public int TimeAverage { get; set; } = 0;
            public double DistanceAverage { get; set; } = 0;
            public bool IsUpdated {get; set; } = false;
        }

        // a list of these to hold all resumes with feedback summary
        public class ResumeSummaryDto
        {
            public Guid Id { get; set; }
            public string FileName { get; set; } = string.Empty;
            public DateTimeOffset UploadedAt { get; set; }
            public string FriendlyName { get; set; }
            public string? NocCode { get; set; }
            public string? NocTitle { get; set; }
            public StatDto Stats { get; set; }
        }

        

        // This controller is to hold functions and API calls that server needs to perform that are not simple CRUD operations:

        // Total views of a resume.
        // Total likes of a resume.
        // Total dislikes of a resume.
        // Average viewing duration of a resume.
        // Average viewing distance of a resume.

        // All resumes uploaded by a user.
        // A list of resumes (from one user) with their feedback summary (likes, dislikes, average viewing duration, average viewing distance).
        // A resume that a user has not given feedback on yet.

        // function that collects the total views, likes, dislikes, and average viewing duration and distance for a resume
        // and returns it as a StatDto object
        public async Task<StatDto> GetResumeStats(Guid resumeId)
        {
            StatDto resumeStats = new StatDto { ResumeID = resumeId };
            int likeCount = 0;
            int dislikeCount = 0;
            int timeTotal = 0;
            double distanceTotal = 0;

            var resume = _dbContext.Resumes.Where(r => r.Id.Equals(resumeId)).Include(resume => resume.Feedbacks).SingleOrDefault();

            User? user = null;
            Guid? userId = userService.FindUser(User);
            if (userId != null)
            {
                user = _dbContext.Users.First(u => u.Id == userId);
                
                //var updatedResumeList = _dbContext.Resumes.Where(r => r.Feedbacks.Any(r => r.CreatedAt > user.LastResumesView) && r.UserId == user.Id).Select(r => r.Id).ToList();
                //return Ok(updatedResumeList);
            }
            

            if (resume is null)
            {
                Console.WriteLine("Resume does not exist");
            }
            else
            {
                bool updated = false;
                foreach(var f in resume.Feedbacks)
                {
                    if (f.IsLiked == true) { likeCount++;}
                    else { dislikeCount++;}
                    timeTotal = timeTotal + f.ViewingDuration;
                    distanceTotal = distanceTotal + f.ViewingDistance;
                    if(user != null)
                    {
                        if (f.CreatedAt > user.LastResumesView)
                        {
                            updated = true;
                        }
                    }
                }
                resumeStats.ResumeID = resumeId;
                resumeStats.ViewTotal = likeCount + dislikeCount;
                resumeStats.LikeTotal = likeCount;
                resumeStats.DislikeTotal = dislikeCount;
                resumeStats.IsUpdated = updated;
                if (resumeStats.ViewTotal > 0)
                {
                    resumeStats.TimeAverage = timeTotal / resumeStats.ViewTotal;
                    resumeStats.DistanceAverage = distanceTotal / resumeStats.ViewTotal;
                }
            }

            return resumeStats;
        }

        // For testing.
        // This will give the stats of ALL the resume in the database.
        // This must be yeeted before production.
        [HttpGet("")]
        public async Task<IActionResult> GetAllStats(CancellationToken cancellationToken)
        {
            var resumes = await _dbContext.Resumes
                .Select(r => new
                {
                    r.Id,
                    r.FileName,
                    r.FriendlyName,
                    r.UploadedAt,
                    NocCode = r.Noc != null ? r.Noc.Code : null,
                    NocTitle = r.Noc != null ? r.Noc.Title : null
                })
                .ToListAsync(cancellationToken);

            var allResumeStats = new List<ResumeSummaryDto>(resumes.Count);

            foreach (var resume in resumes)
            {
                StatDto stats = await GetResumeStats(resume.Id);
                allResumeStats.Add(new ResumeSummaryDto
                {
                    Id = resume.Id,
                    FileName = resume.FileName,
                    FriendlyName = resume.FriendlyName,
                    UploadedAt = resume.UploadedAt,
                    NocCode = resume.NocCode,
                    NocTitle = resume.NocTitle,
                    Stats = stats
                });
            }

            return Ok(allResumeStats);
        }

        // don't use this lol
        [HttpGet("getTest/")]
        public async Task<IActionResult> GetTest(CancellationToken cancellationToken)
        {
            StatDto stats = await GetResumeStats(Guid.Parse("47d32694-abd3-457b-a742-06168aec01c1")); 
            var result = JsonSerializer.Serialize(stats);
            Console.WriteLine(result);
            return Ok(result);
        }

        // gets all resumes from a user
        [HttpGet("getAllResumes"/*/{uid}"*/)]
        public async Task<IActionResult> GetAllResumes(/*string uid,*/ CancellationToken cancellationToken)
        {
            //var res = Guid.TryParse(uid, out var userId);
            //if (res == false)
            //{
            //    return BadRequest();
            //}

            var userId = userService.FindUser(User);
            if (userId == null || userId == Guid.Empty)
            {
                // what this checks is almost definitely going to need to be changed when guests are implemented
                Console.WriteLine("no user logged in, guests won't be able to own Resumes. using seed account while testing");
                // USING SEED USER FOR TESTING
                var user = await _dbContext.Users
                .SingleOrDefaultAsync(u => u.Id == DevDataSeeder.TestUserId, cancellationToken);

                if (user is null)
                {
                    // this can probably be the result of this after we have no need for the seed user
                    return BadRequest("Must be logged in to view Resume Stats.");
                }
                userId = user.Id;
            }
            
            var resumes = _dbContext.Resumes.Where(r => r.UserId.Equals(userId)).ToListAsync();
            //var result = JsonSerializer.Serialize(resumes);
            Console.WriteLine("result is \n" + resumes);
            return resumes == null ? NotFound() : Ok(resumes);
        }


        // gets all resumes from a user along with their stats
        [HttpGet("getAllResumeStats"/*/{uid}"*/)]
        public async Task<IActionResult> GetAllResumeStats(/*string uid,*/ CancellationToken cancellationToken)
        {
            //var res = Guid.TryParse(uid, out var userId);
            //if (res == false)
            //{
            //    return BadRequest();
            //}

            var userId = userService.FindUser(User);
            if (userId == null || userId == Guid.Empty)
            {
                // what this checks is almost definitely going to need to be changed when guests are implemented
                Console.WriteLine("no user logged in, guests won't be able to own Resumes. using seed account while testing");
                // USING SEED USER FOR TESTING
                var user = await _dbContext.Users
                .SingleOrDefaultAsync(u => u.Id == DevDataSeeder.TestUserId, cancellationToken);

                if (user is null)
                {
                    // this can probably be the result of this after we have no need for the seed user
                    return BadRequest("Must be logged in to view Resume Stats.");
                }
                userId = user.Id;
            }

            // get list of resumes
            var resumes = _dbContext.Resumes
                .Where(r => r.UserId.Equals(userId))
                .Include(r => r.Noc)
                .OrderByDescending(r => r.UploadedAt)
                .ToList();

            if(resumes == null)
            {
                Console.WriteLine("no resumes exist");
                return NotFound();
            }

            List<ResumeSummaryDto> allResumeStats = new List<ResumeSummaryDto>();

            foreach (var resume in resumes)
            {
                StatDto stats = await GetResumeStats(resume.Id);
                allResumeStats.Add(new ResumeSummaryDto { 
                    Id = resume.Id,
                    FileName = resume.FileName,
                    UploadedAt = resume.UploadedAt,
                    FriendlyName = resume.FriendlyName,
                    Stats = stats ,
                    NocCode = resume.Noc?.Code,
                    NocTitle = resume.Noc?.Title });
            }

            //var result = JsonSerializer.Serialize(allResumeStats);
            return Ok(allResumeStats);
        }


        [HttpGet("getSingleResumeStats/{resumeid}")]
        public async Task<IActionResult> GetSingleResumeStats(string resumeid, CancellationToken cancellationToken)
        {
            var res = Guid.TryParse(resumeid, out var resumeID);
            if (res == false)
            {
                // not a proper Guid
                return BadRequest("guid bad");
            }

            // get resume
            var resume = _dbContext.Resumes
                .Include(r => r.Noc)
                .Where(r => r.Id.Equals(resumeID))
                .SingleOrDefault();
            if (resume == null)
            {
                return NotFound("resume doesn't exist");
            }
            StatDto stats = await GetResumeStats(resumeID);
            ResumeSummaryDto ResumeStats = new ResumeSummaryDto
            {
                Id = resume.Id,
                FileName = resume.FileName,
                UploadedAt = resume.UploadedAt,
                FriendlyName = resume.FriendlyName,
                Stats = stats,
                NocCode = resume.Noc?.Code,
                NocTitle = resume.Noc?.Title
            };
            var result = JsonSerializer.Serialize(stats);
            Console.WriteLine(result);
            return Ok(ResumeStats);
        }


    }
}
