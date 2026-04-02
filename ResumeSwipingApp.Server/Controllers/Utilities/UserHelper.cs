using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Data;
using ResumeSwipingApp.Server.Models;
using System.Security.Claims;
using System.Security.Cryptography;

namespace ResumeSwipingApp.Server.Controllers.Utilities
{
    public class UserHelper(AppDbContext dbContext)
    {

        private readonly AppDbContext _dbContext = dbContext;

        public Guid? FindUser(ClaimsPrincipal user)
        {
            if(user.Identity == null)
            {
                // that's a problem that needs debuggin
                // let there be crashing
                Console.WriteLine("identity doesn't exist here");
                return null;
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

        /// <summary>
        /// Synchronizes the email address of an existing user in the database with the email claim from the specified
        /// principal, if they differ.
        /// </summary>
        /// <remarks>This method only updates the email address for users who already exist in the
        /// database and whose email claim differs from the stored value. No action is taken if the user does not exist,
        /// the claims are missing, or the email is unchanged.</remarks>
        /// <param name="user">The claims principal representing the authenticated user. Must contain a valid identity and a name
        /// identifier claim.</param>
        /// <param name="cancellationToken">A cancellation token that can be used to cancel the asynchronous operation.</param>
        /// <returns>true if the user's email address was updated in the database; otherwise, false.</returns>
        public async Task<bool> SyncExistingUserEmailAsync(ClaimsPrincipal user, CancellationToken cancellationToken = default)
        {
            if (user?.Identity == null)
            {
                Console.WriteLine("Claim has no identity.");
                return false;
            }

            var sub = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrWhiteSpace(sub))
            {
                return false;
            }

            var existingUser = await _dbContext.Users
                .SingleOrDefaultAsync(u => u.GoogleSub == sub, cancellationToken);

            if (existingUser is null)
            {
                // Not an existing user in app DB.
                return false;
            }

            var currentEmailFromClaims = user.FindFirst(ClaimTypes.Email)?.Value;
            if (string.IsNullOrWhiteSpace(currentEmailFromClaims))
            {
                return false;
            }

            if (string.Equals(existingUser.Email, currentEmailFromClaims, StringComparison.Ordinal))
            {
                return false; // No change.
            }

            existingUser.Email = currentEmailFromClaims;
            await _dbContext.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}
