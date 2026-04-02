using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using ResumeSwipingApp.Server.Controllers.Utilities;
using ResumeSwipingApp.Server.Data;
using ResumeSwipingApp.Server.Models;
using System.ComponentModel.DataAnnotations;
using System.Security.Claims;

namespace ResumeSwipingApp.Server.Controllers
{
    [ApiController]
    [Route("api/user")]
    public class UserController(AppDbContext dbContext) : ControllerBase
    {
        private readonly AppDbContext _dbContext = dbContext;
        private UserHelper userService = new UserHelper(dbContext);

        [HttpPost("login")]
        public async Task<IActionResult> FindUser(CancellationToken cancellationToken)
        {
            // this for testing only
            var email = User.FindFirst(ClaimTypes.Email)?.Value;
            var sub = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            Console.WriteLine("email - " + email);
            Console.WriteLine("sub - " + sub);

            // call user helper to pretty much just check for existence
            var uid = userService.FindUser(User);

            // google login's been treated as an optional step
            if(uid == null)
            {
                return BadRequest("User hasn't logged in");
            }
            
            // user doesn't yet exist here
            if (uid == Guid.Empty)
            {
                // create user
                var id = await CreateUser(cancellationToken);
                return id == null ? NotFound() : Ok(id);
            }
            else {
                // user exists, sync email if needed
                await userService.SyncExistingUserEmailAsync(User, cancellationToken);
                // returning user, returns user's Id for testing purposes
                return Ok(uid);
            }
        }


        [HttpPost("create")]
        public async Task<IActionResult> CreateUser(CancellationToken cancellationToken)
        {
            try
            {
                Console.WriteLine("email - " + User.FindFirst(ClaimTypes.Email)?.Value);
                Console.WriteLine("sub - " + User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
                var entity = new User
                {
                    Id = Guid.NewGuid(),
                    Email = User.FindFirst(ClaimTypes.Email)?.Value ?? string.Empty,
                    GoogleSub = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? string.Empty
                };
                Console.WriteLine("user success");
                _dbContext.Users.Add(entity);
                await _dbContext.SaveChangesAsync();
                Console.WriteLine("added user " + entity);
                return Ok(new { entity.Id });
            }
            catch (Exception ex) { 
            Console.WriteLine("user creation failure - \n" + ex.ToString());
                return BadRequest(ex.ToString());
            }
            
        }

        /// <summary>
        /// Deletes the currently authenticated user account and signs the user out of the application.
        /// This action deletes the user account associated with the current authentication context.
        /// If the user does not exist or is already signed out, the method completes without error.
        /// The operation is not permitted for test account.
        /// </summary>
        /// <param name="cancellationToken">A cancellation token that can be used to cancel the operation.</param>
        /// <returns>An <see cref="IActionResult"/> indicating the result of the operation. Returns <see cref="NoContentResult"/>
        /// if the user is successfully deleted or already signed out; returns <see cref="ForbidResult"/> if the
        /// operation is not permitted.</returns>
        [HttpDelete("me")]
        [Authorize]
        public async Task<IActionResult> DeleteCurrentUser(CancellationToken cancellationToken)
        {
            var uid = userService.FindUser(User);

            // Auth cookie exists but no linked app user.
            if (uid is null || uid == Guid.Empty)
            {
                await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
                return NoContent();
            }

            // Don't let test user off themself.
            if (uid.Value == DevDataSeeder.TestUserId)
            {
                return Forbid();
            }

            // If somehow the user doesn't exist, just sign them out.
            var user = await _dbContext.Users.FindAsync([uid.Value], cancellationToken);
            if (user is null)
            {
                await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
                return NoContent();
            }

            // Delete user and sign out.
            _dbContext.Users.Remove(user);
            await _dbContext.SaveChangesAsync(cancellationToken);

            await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
            return NoContent();
        }

        [HttpPost("updatereview/")]
        [Authorize]
        public async Task<IActionResult> LastResumeView(CancellationToken cancellationToken)
        {
            Guid? userId = userService.FindUser(User);
            if(userId != null)
            {
                User user = _dbContext.Users.First(x => x.Id == userId);
                user.LastResumesView = DateTimeOffset.UtcNow;
                await _dbContext.SaveChangesAsync();
                return Ok();
            }
            return BadRequest("userId was null");
        }
    }
}
