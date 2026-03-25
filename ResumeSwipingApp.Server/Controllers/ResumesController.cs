using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Controllers.Utilities;
using ResumeSwipingApp.Server.Data;
using ResumeSwipingApp.Server.Models;

namespace ResumeSwipingApp.Server.Controllers
{
    [ApiController]
    [Route("api/resumes")]
    public class ResumesController(AppDbContext dbContext) : ControllerBase
    {
        private readonly AppDbContext _dbContext = dbContext;
        private UserHelper userService = new UserHelper(dbContext);

        // Upload resume
        // check if a file isn't a null
        // copy file into memory
        // prepare the additional data needed to fit the resume file into database
        // put into database
        // save the change in database
        [HttpPost("upload")]
        public async Task<IActionResult> Upload([FromForm] IFormFile file, CancellationToken cancellationToken)
        {
            if (file is null || file.Length == 0)
            {
                return BadRequest("A file is required.");
            }

            //UNCOMMENT TO CREATE NEW USER IN DB
            //var user = new User { Id = Guid.Empty};
            //_dbContext.Users.Add(user);
            //await _dbContext.SaveChangesAsync(cancellationToken);

            //COMMENT OUT WHEN CREATING NEW USER, UNCOMMENT TO GET USER
            //var user = await _dbContext.Users.SingleAsync(cancellationToken);

            var uid = userService.FindUser(User);
            if (uid == null || uid == Guid.Empty)
            {
                // what this checks is almost definitely going to need to be changed when guests are implemented
                Console.WriteLine("no user logged in, guests won't be able to upload. using seed account while testing");
                // USING SEED USER FOR TESTING
                var user = await _dbContext.Users
                .SingleOrDefaultAsync(u => u.Id == DevDataSeeder.TestUserId, cancellationToken);

                if (user is null)
                {
                    // this can probably be the result of this after we have no need for the seed user
                    return BadRequest("Must be logged in to upload Resumes.");
                }
                uid = user.Id;
            }

            await using var memoryStream = new MemoryStream();
            await file.CopyToAsync(memoryStream, cancellationToken);

            var entity = new Resume
            {
                Id = Guid.NewGuid(),
                FileName = file.FileName,
                ContentType = string.IsNullOrWhiteSpace(file.ContentType)
                    ? "application/octet-stream"
                    : file.ContentType,
                Size = file.Length,
                Data = memoryStream.ToArray(),
                UserId = (Guid)uid, // cast to non-nullable Guid, should never be null here
                UploadedAt = DateTimeOffset.UtcNow
            };

            _dbContext.Resumes.Add(entity);
            await _dbContext.SaveChangesAsync(cancellationToken);

            return Ok(new { entity.Id });
        }

        // Download
        // Use the given ID to retrieve relevant data of the resume
        // Return it
        [HttpGet("download/{id}")]
        public async Task<IActionResult> Download(string id, CancellationToken cancellationToken)
        {
            if (!Guid.TryParse(id, out var resumeGuid))
            {
                return BadRequest("Invalid resume id.");
            }

            var resume = await _dbContext.Resumes.FindAsync([resumeGuid], cancellationToken);

            if (resume is null)
            {
                return NotFound();
            }

            return File(resume.Data, resume.ContentType, resume.FileName);
        }

        // Random
        // Get a random resume
        [HttpGet("random")]
        public async Task<IActionResult> Random(CancellationToken cancellationToken)
        {
            //get a random resume from _dbContext.Resumes
            var resume = await _dbContext.Resumes
                .OrderBy(r => Guid.NewGuid())
                .Select(r => new { r.Id }) // Only selecting the ID to be used with /download/{id}
                .FirstOrDefaultAsync(cancellationToken);

            if (resume is null)
            {
                return NotFound("No resumes available.");
            }

            return Ok(resume);  // Returns JSON: { "id": "..." }
            //var resume = Directory.GetFiles("./resumes");

            //if (resume is null)
            //{
            //    return NotFound("No resumes available.");
            //}
            //int selectedFile = new Random().Next(0, resume.Length);
            //byte[] buffer = System.IO.File.ReadAllBytes(resume[selectedFile]);
            //return File(buffer, "application/pdf");
        }



        // RandomNew
        // Get a random resume that the user hasn't given feedback to yet
        // Created separately from the random API route so any testing not involving users isn't impacted
        // This should replace the random API route after user accounts are completely implemented
        [HttpGet("randomNew"/*/{uid}"*/)]
        public async Task<IActionResult> RandomNew(/*string uid,*/ CancellationToken cancellationToken)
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
                Console.WriteLine("no user logged in, using seed account until guests are implemented");
                // USING SEED USER FOR TESTING
                var user = await _dbContext.Users
                .SingleOrDefaultAsync(u => u.Id == DevDataSeeder.TestUserId, cancellationToken);

                if (user is null)
                {
                    // this should be fine once guests exist, for now throw badrequest
                    return BadRequest("no user found, guests don't exist yet. login needed for now");
                }
                userId = user.Id;
            }

            //get a random resume from _dbContext.Resumes
            //var resume = await _dbContext.Resumes
            //    .Where(r => !r.Feedbacks.Any(r => r.JudgingUserId == userId)) // where no feedback for the resume has been given by the user
            //    .OrderBy(r => Guid.NewGuid())
            //    .Select(r => r.Id) // Only selecting the resume ID to be used with /download/{id}
            //    .FirstOrDefaultAsync(cancellationToken);


            //if (resume == Guid.Empty)
            //{
            //    Console.WriteLine("no resumes available");
            //    return NotFound("No resumes available.");
            //}
            //Console.WriteLine("resume picked = " + resume);
            //return Ok(resume);

            //get a random resume from _dbContext.Resumes
            var resume = await _dbContext.Resumes
                .OrderBy(r => Guid.NewGuid())
                .Where(r => !r.Feedbacks.Any(r => r.JudgingUserId == userId)) // where no feedback for the resume has been given by the user
                .Select(r => new { r.Id }) // Only selecting the ID to be used with /download/{id}
                .FirstOrDefaultAsync(cancellationToken);

            if (resume is null)
            {
                Console.WriteLine("no resumes available");
                return NotFound("No resumes available.");
            }
            Console.WriteLine("resume picked = " + resume);
            return Ok(resume);
        }



        // Update friendly name
        [HttpPatch("{id}/friendly-name")]
        public async Task<IActionResult> UpdateFriendlyName(string id, [FromBody] UpdateFriendlyNameRequest request, CancellationToken cancellationToken)
        {
            if (!Guid.TryParse(id, out var resumeGuid))
            {
                return BadRequest("Invalid resume id.");
            }

            var resume = await _dbContext.Resumes.FindAsync([resumeGuid], cancellationToken);

            if (resume is null)
            {
                return NotFound();
            }

            resume.FriendlyName = request.FriendlyName ?? string.Empty;
            await _dbContext.SaveChangesAsync(cancellationToken);

            return Ok();
        }

        // Delete resume
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id, CancellationToken cancellationToken)
        {
            if (!Guid.TryParse(id, out var resumeGuid))
            {
                return BadRequest("Invalid resume id.");
            }

            var resume = await _dbContext.Resumes.FindAsync([resumeGuid], cancellationToken);

            if (resume is null)
            {
                return NotFound();
            }

            _dbContext.Resumes.Remove(resume);
            await _dbContext.SaveChangesAsync(cancellationToken);

            return NoContent();
        }
    }

    public record UpdateFriendlyNameRequest(string? FriendlyName);
}