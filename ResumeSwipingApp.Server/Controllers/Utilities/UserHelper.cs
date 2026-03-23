using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Data;
using ResumeSwipingApp.Server.Models;
using System.Security.Claims;
using System.Security.Cryptography;

namespace ResumeSwipingApp.Server.Controllers.Utilities
{
    public class UserHelper(AppDbContext dbContext) : ControllerBase
    {

        private readonly AppDbContext _dbContext = dbContext;

        public Guid? FindUser(ClaimsPrincipal user)
        {
            if(user?.Identity == null)
            {
                // that's a problem that needs debuggin
                // let there be crashing
                Console.WriteLine("identity doesnt exist here");
            }

            var sub = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (sub == null)
            {
                // user hasn't logged in with google, client should be told somehow
                return null;
            }

            // grab user ID
            Guid.TryParse(_dbContext.Users.Where(r => r.GoogleSub.Equals(sub)).Select(r => r.GoogleSub).SingleOrDefault(), out var uid);

            // no need to check the TryParse result here, on success uid is the User's ID, on failure uid is Guid.Empty
            // so if the sub isn't yet linked to a User, this function returns Guid.Empty
            return uid;

        }
    }
}
