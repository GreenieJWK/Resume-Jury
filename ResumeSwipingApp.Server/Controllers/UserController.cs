using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Controllers.Utilities;
using ResumeSwipingApp.Server.Data;
using ResumeSwipingApp.Server.Models;
using System.ComponentModel.DataAnnotations;
using System.Security.Claims;

namespace ResumeSwipingApp.Server.Controllers
{
    [ApiController]
    [Route("api/user")]
    [Authorize]
    public class UserController(AppDbContext dbContext) : ControllerBase
    {
        private readonly AppDbContext _dbContext = dbContext;
        private UserHelper userService = new UserHelper(dbContext);

        [HttpPost("login")]
        public async Task<IActionResult> Login(CancellationToken cancellationToken)
        {

            // call user helper to pretty much just check for existence
            var uid = userService.FindUser(User);

            // login's been treated as an optional step
            if(uid == null)
            {
                Console.WriteLine("User hasn't logged in");
                return BadRequest("User hasn't logged in");
            }
            
            // user doesn't yet exist here
            if (uid == Guid.Empty)
            {
                Console.WriteLine("no account found, creating user");
                // create user
                var id = await CreateUser(cancellationToken);
                return id == null ? NotFound() : Ok(id);
            }
            else {
                // if User account, and a previously used Guest Id is present
                if (User.FindFirst(ClaimTypes.Role)?.Value == "User" && User.FindFirst(ClaimTypes.UserData)?.Value != "")
                {
                    if (Guid.TryParse(User.FindFirst(ClaimTypes.UserData)?.Value, out var guestId))
                    {
                        // call UpdateUser to move the Guest's Feedbacks to the User
                        Console.WriteLine("moving Guest feedback from " + guestId + "to existing User account " + uid);
                        await UpdateUserFeedbacks((Guid)uid, guestId, cancellationToken);
                    }
                    else
                    {
                        Console.WriteLine("UserData Guid parse failure in Login");
                    }

                }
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
                Console.WriteLine("create email - " + User.FindFirst(ClaimTypes.Email)?.Value);
                Console.WriteLine("create sub - " + User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
                var uid = Guid.NewGuid();
                // grab already-created Id from NameIdentifier if creating a Guest
                if(User.FindFirst(ClaimTypes.Role)?.Value == "Guest")
                {
                    
                    var res = Guid.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out uid);
                    if (res == false) 
                    {
                        return BadRequest("no Guest identifier found");
                    }
                    Console.WriteLine("creating guest account with uid " + uid);
                }

                var entity = new User
                {
                    Id = uid,
                    Email = User.FindFirst(ClaimTypes.Email)?.Value ?? string.Empty,
                    GoogleSub = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? string.Empty
                };
                Console.WriteLine("user success");
                _dbContext.Users.Add(entity);
                await _dbContext.SaveChangesAsync();
                Console.WriteLine("added user " + entity);

                // if User account, and a previously used Guest Id is present
                if (User.FindFirst(ClaimTypes.Role)?.Value == "User" && User.FindFirst(ClaimTypes.UserData)?.Value != "")
                {
                    if(Guid.TryParse(User.FindFirst(ClaimTypes.UserData)?.Value, out var guestId))
                    {
                        // call UpdateUser to move the Guest's Feedbacks to the User
                        Console.WriteLine("moving Guest feedback from " + guestId + "to new User account " + entity.Id);
                        await UpdateUserFeedbacks(entity.Id, guestId, cancellationToken);
                    }
                    else
                    {
                        Console.WriteLine("UserData Guid parse failure in CreateUser");
                    }

                }

                return Ok(new { entity.Id });
            }
            catch (Exception ex) { 
            Console.WriteLine("user creation failure - \n" + ex.ToString());
                return BadRequest(ex.ToString());
            }
            
        }


        // function for updating all Feedback from a Guest account to be linked to a User account instead
        public async Task<IActionResult> UpdateUserFeedbacks(Guid userId, Guid guestId, CancellationToken cancellationToken)
        {

            // get all Feedbacks the Guest owns, if any
            var guestList = _dbContext.Feedbacks.Where(f => f.JudgingUserId.Equals(guestId)).Include(f => f.Resume).ToList();
            // edit Feedbacks only if the Guest owns any
            if (guestList != null && guestList.Count != 0) {

                // get any Feedbacks that both accounts have given for the same Resume
                // query is: get (from) Feedbacks where ResumeId is in the guestList and JudgingUserId is the User account
                var dupeFeedbacks = _dbContext.Feedbacks.ToList().Where(f => guestList.Any(feedback => feedback.ResumeId == f.ResumeId) && (f.JudgingUserId == userId));
                _dbContext.UpdateRange(guestList);
                _dbContext.UpdateRange(dupeFeedbacks);
                
                foreach(var userFeedback in dupeFeedbacks)
                { 
                    // grab the Guest's feedback for the same resume
                    var guestFeedback = guestList.Where(f => f.ResumeId == userFeedback.ResumeId).Single();
                    
                    // if Feedback Ids match it's already been processed as Guest's overwriting User's
                    // EF core puts it in the dupeFeedbacks list when the Feedback's JudgingUserId is updated, giving it another turn on the foreach
                    // this check skips it's second turn
                    if(guestFeedback.Id != userFeedback.Id)
                    {
                        switch (guestFeedback.CreatedAt > userFeedback.CreatedAt)
                        {
                            case (true):
                                // the Guest's Feedback is newer and should replace the User's
                                // set the userFeedback to be deleted, and set the guestFeedback's JudgingUserId to the User's Id
                                _dbContext.Remove(userFeedback);
                                guestFeedback.JudgingUserId = userId;
                                break;
                            case (false):
                                // the User's Feedback is newer and should stay put
                                // set the guestFeedback to be deleted, and leave the userFeedback's as-is
                                _dbContext.Remove(guestFeedback);
                                break;
                        }
                    }
                }

                // need to also delete all Guest feedbacks for Resumes that are owned by the User account
                var selfReports = guestList.Where(f => f.Resume.UserId == userId).ToList();
                foreach(var feedback in selfReports)
                {
                    _dbContext.Remove(feedback);
                }

                // set all of guestList to be owned by the User, all the feedbacks that aren't being kept are already set for deletion
                foreach(var feedback in guestList)
                {
                    feedback.JudgingUserId = userId;
                }

                Console.WriteLine("saving Guest feedback transfer edits to database");

                await _dbContext.SaveChangesAsync();

            }
            else { Console.WriteLine("guestList null or empty, no feedbacks found from Guest"); }

            // delete the Guest account after it has no Feedbacks left
            var guestAccount = _dbContext.Users.Where(g => g.Id == guestId).FirstOrDefault();
            if (guestAccount != null)
            {
                _dbContext.Remove(guestAccount);
                await _dbContext.SaveChangesAsync();
            }
            // remove the Guest's Id from the user's claims via RemoveGuestIdClaim()
            await RemoveGuestIdClaim();
            return Ok();
        }


        // function for removing the Guest identifier from the UserData field in the User's identity claims
        // creates a new identity with otherwise the same data as the current, sets UserData to "", and calls SignInAsync to set the cookie
        public async Task<IActionResult> RemoveGuestIdClaim()
        {
            var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var email = User.FindFirst(ClaimTypes.Email)?.Value;
            var role = User.FindFirst(ClaimTypes.Role)?.Value;
            var name = User.FindFirst(ClaimTypes.Name)?.Value;
            var userData = "";

            if (id == null || email == null || role == null || name == null) { 
                Console.WriteLine("Somehow one or more User claims are null in UserController.RemoveGuestIdClaim()"); 
                return BadRequest("no claim data present"); }

            var claims = new List<Claim>
            {
                new(ClaimTypes.NameIdentifier, id),
                new(ClaimTypes.Email, email),
                new(ClaimTypes.Name, name),
                new(ClaimTypes.Role, role),
                new(ClaimTypes.UserData, userData) // setting to "", removing the Guest Id from the UserData
            };

            // build new cookie with the updated Claims
            var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
            var principal = new ClaimsPrincipal(identity);

            // Issues auth cookie according to AddCookie options configured in Program.cs.
            await HttpContext.SignInAsync(
                CookieAuthenticationDefaults.AuthenticationScheme,
                principal,
                new AuthenticationProperties
                {
                    IsPersistent = true,
                    AllowRefresh = true
                });
            return Ok();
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
