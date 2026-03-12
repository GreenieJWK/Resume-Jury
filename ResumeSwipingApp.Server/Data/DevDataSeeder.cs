using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Models;

namespace ResumeSwipingApp.Server.Data;

// Seeding the database with whatever is needed we need during the development.
public static class DevDataSeeder
{
    public static readonly Guid TestUserId = Guid.Parse("11111111-1111-1111-1111-111111111111");

    public static async Task SeedAsync(AppDbContext db, CancellationToken cancellationToken = default)
    {
        var user = await db.Users.SingleOrDefaultAsync(u => u.Id == TestUserId, cancellationToken);

        if (user is null)
        {
            db.Users.Add(new User
            {
                Id = TestUserId,
                Email = "test-user@gmail.com",
                GoogleSub = "test-user"
            });

            await db.SaveChangesAsync(cancellationToken);
        }
    }
}