using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Controllers.Utilities;
using ResumeSwipingApp.Server.Data;
using ResumeSwipingApp.Server.Models;
using ResumeSwipingApp.Server.Services;
using System.Linq;
using System.Net;

namespace ResumeSwipingApp.Server.Controllers
{
    [ApiController]
    [Route("api/resumes")]
    [Authorize]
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
        [Authorize(Roles = "User")]
        public async Task<IActionResult> Upload([FromForm] IFormFile file, CancellationToken cancellationToken)
        {
            if (file is null || file.Length == 0)
            {
                return BadRequest("A file is required.");
            }

            if(file.Length > 1000000)
            {
                return BadRequest("File too big");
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

            var contentType = string.IsNullOrWhiteSpace(resume.ContentType)
                ? "application/pdf"
                : resume.ContentType;

            // Force browser preview behavior when supported (PDF viewers).
            var safeFileName = Uri.EscapeDataString(resume.FileName);
            Response.Headers.ContentDisposition = $"inline; filename*=UTF-8''{safeFileName}";

            return File(resume.Data, contentType);
        }

        // Random
        // Get a random resume
        [HttpGet("random/{category}")]
        public async Task<IActionResult> Random(string category, CancellationToken cancellationToken)
        {
            var query = _dbContext.Resumes.AsQueryable();

            //if (category != "0")
            //{
            //    var filteredNocList = NocSearchService.SearchByDefinitionAsync(category).Result;
            //    var ids = filteredNocList.Select(n => n.Id as int?).ToList();
            //    query = query.Where(r => ids.Contains(r.NocId));
            //}


            //get a random resume from _dbContext.Resumes
            var resume = await query
                .OrderBy(r => Guid.NewGuid())
                .Select(r => new { r.Id })// Only selecting the ID to be used with /download/{id}
                .FirstOrDefaultAsync(cancellationToken);

            if (resume is null)
            {
                return NotFound("No resumes available.");
            }

            return Ok(resume);  // Returns JSON: { "id": "..." }
        }



        // RandomNew
        // Get a random resume that the user hasn't given feedback to yet
        // Created separately from the random API route so any testing not involving users isn't impacted
        // This should replace the random API route after user accounts are completely implemented
        [HttpGet("randomNew/{noc}")]
        public async Task<IActionResult> RandomNew(string noc, CancellationToken cancellationToken)
        {
            //var res = Guid.TryParse(uid, out var userId);
            //if (res == false)
            //{
            //    return BadRequest();
            //}
            Console.WriteLine("noc is " + noc);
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
            var resume = await _dbContext.Resumes
                .OrderBy(r => Guid.NewGuid())
                .Where(r => !r.Feedbacks.Any(r => r.JudgingUserId == userId) && (r.UserId != userId) && (noc == "null" ? true : r.Noc.Code == noc)) // where not owned by and no feedback for the resume has been given by the user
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
        [Authorize(Roles = "User")]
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

            if(request.FriendlyName != null)
            {
                if(request.FriendlyName.Length > 100)
                {
                    return BadRequest("Note too long");
                }
            }
            resume.FriendlyName = request.FriendlyName ?? string.Empty;
            await _dbContext.SaveChangesAsync(cancellationToken);

            return Ok();
        }

        // Update resume NOC classification
        [HttpPatch("{id}/noc")]
        public async Task<IActionResult> UpdateResumeNoc(
            string id,
            [FromBody] UpdateResumeNocRequest request,
            CancellationToken cancellationToken)
        {
            if (!Guid.TryParse(id, out var resumeGuid))
            {
                return BadRequest("Invalid resume id.");
            } // Check if resume ID is a valid GUID.

            var resume = await _dbContext.Resumes.FindAsync([resumeGuid], cancellationToken);

            if (resume is null)
            {
                return NotFound();
            } // Check if resume exists.

            var userId = userService.FindUser(User); // Get the user ID of the currently logged-in user from the User claims.
            if (userId == null || userId == Guid.Empty) // Allow test account access for now.
            {
                Console.WriteLine("No user logged in, using test account.");
                var user = await _dbContext.Users
                    .SingleOrDefaultAsync(u => u.Id == DevDataSeeder.TestUserId, cancellationToken);

                if (user is null)
                {
                    return BadRequest("Must be logged in to update resume NOC.");
                }

                userId = user.Id;
            }

            if (resume.UserId != userId)
            {
                return Forbid();
            } // Ensure that the user owns the resume before allowing NOC updates.

            var normalizedNocCode = request.NocCode?.Trim(); // Trim whitespaces.

            if (string.IsNullOrWhiteSpace(normalizedNocCode))
            {
                resume.NocId = null;
                await _dbContext.SaveChangesAsync(cancellationToken);

                return Ok(new UpdateResumeNocResponse(null, null));
            } // If the NOC code is empty or null, remove the NOC association from the resume.

            var noc = await _dbContext.NocClassifications
                .AsNoTracking()
                .SingleOrDefaultAsync(x => x.Code == normalizedNocCode, cancellationToken); // Check if the provided NOC code exists.

            if (noc is null)
            {
                return BadRequest("NOC code not found.");
            }

            resume.NocId = noc.Id;
            await _dbContext.SaveChangesAsync(cancellationToken);

            return Ok(new UpdateResumeNocResponse(noc.Code, noc.Title));
        }

        // Delete resume
        [HttpDelete("{id}")]
        [Authorize(Roles = "User")]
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
    public record UpdateResumeNocRequest(string? NocCode);
    public record UpdateResumeNocResponse(string? NocCode, string? NocTitle);
}