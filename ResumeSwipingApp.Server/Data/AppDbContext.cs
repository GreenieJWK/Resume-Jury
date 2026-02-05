using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Models;

namespace ResumeSwipingApp.Server.Data
{
    public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
    {
        // constructor for dependency injection
        // basically, this allows us to configure the DbContext in Program.cs and have it injected into our controllers
        public DbSet<Resume> Resumes => Set<Resume>();

        // configure the model
        // this is where we can specify things like max length for string properties, relationships between entities, etc.
        // for cases where there is a mismatch between the C# data types and the database data types
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Resume>(builder =>
            {
                builder.Property(x => x.FileName).HasMaxLength(260);
                builder.Property(x => x.ContentType).HasMaxLength(256);
            });
        }
    }
}