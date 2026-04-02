using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using ResumeSwipingApp.Server.Models;

namespace ResumeSwipingApp.Server.Data
{
    public class DeleteUserInterceptor : SaveChangesInterceptor
    {
        // This interceptor listens for when a User entity is being deleted.
        // This is needed because SQL Server is assuming the possibility that a Feedback's Resume could be owned by JudgingUser,
        // which could create a multi-cascade-paths issue (delete user -> delete user's resume -> delete resume's feedback -> unable to set feedback's JudgingUserId to null because it is deleted).
        // So instead, we will have the DB to do nothing to feedbacks when a user is deleted,
        // and we will use this interceptor to null the JudgingUserId of any Feedback given by a user when that user is deleted.
        public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(
            DbContextEventData eventData,
            InterceptionResult<int> result,
            CancellationToken cancellationToken = default)
        {
            var dbContext = eventData.Context;
            if (dbContext is null)
                return result;

            // Find users being deleted
            var deletedUsers = dbContext.ChangeTracker
                .Entries<User>()
                .Where(e => e.State == EntityState.Deleted)
                .Select(e => e.Entity.Id)
                .ToList();

            if (deletedUsers.Count == 0)
                return result;

            // Bulk update feedbacks from those users
            await dbContext.Set<Feedback>()
                .Where(f => f.JudgingUserId.HasValue && deletedUsers.Contains(f.JudgingUserId.Value))
                .ExecuteUpdateAsync(s => s.SetProperty(f => f.JudgingUserId, (Guid?)null), cancellationToken);

            return result;
        }
    }
}