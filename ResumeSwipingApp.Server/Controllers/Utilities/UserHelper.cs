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
            if(user.Identity == null)
            {
                // that's a problem that needs debuggin
                // let there be crashing
                Console.WriteLine("identity doesnt exist in FindUser");
            }

            var sub = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (sub == null)
            {
                // user hasn't logged in with google or gotten a guest Id
                Console.WriteLine("user has no google sub or guest Id");
                return null;
            }

            if (user.FindFirst(ClaimTypes.Role)?.Value == "Guest") {
                // sub contains the guest's Id instead of a google ID
                var guestId = _dbContext.Users.Where(r => r.Id.Equals(Guid.Parse(sub))).Select(u => u.Id).SingleOrDefault();
                // Guid.Empty (all 0s) from this WriteLine means the Guest isn't set up yet in the database, it is NOT the Guest's Id
                Console.WriteLine("Guest account in use, found = " + guestId);
                return guestId;
            }

            // try to grab user ID
            var uid = _dbContext.Users.Where(r => r.GoogleSub.Equals(sub)).Select(u => u.Id).SingleOrDefault();

            // if the sub isn't yet linked to a User, this function returns Guid.Empty due to SingleOrDefault
            // else it's the user's Id
            return uid;

        }
    }
}
