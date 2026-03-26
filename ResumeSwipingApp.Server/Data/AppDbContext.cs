using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Models;

namespace ResumeSwipingApp.Server.Data
{
    public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
    {
        // constructor for dependency injection
        // basically, this allows us to configure the DbContext in Program.cs and have it injected into our controllers
        public DbSet<Resume> Resumes => Set<Resume>();
        public DbSet<User> Users => Set<User>();
        public DbSet<Feedback> Feedbacks => Set<Feedback>();
        public DbSet<NocClassification> NocClassifications => Set<NocClassification>();

        // configure the model
        // this is where we can specify things like max length for string properties, relationships between entities, etc.
        // for cases where there is a mismatch between the C# data types and the database data types
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<NocClassification>(builder =>
            {
                builder.Property(x => x.Code).HasMaxLength(10);
                builder.Property(x => x.Title).HasMaxLength(500);
                builder.Property(x => x.Definition).HasMaxLength(2000);
                builder.Property(x => x.HierarchicalStructure).HasMaxLength(100);

                builder.HasIndex(x => x.Code).IsUnique();
            });

            modelBuilder.Entity<Resume>(builder =>
            {
                builder.Property(x => x.FileName).HasMaxLength(260);
                builder.Property(x => x.ContentType).HasMaxLength(256);

                builder.HasOne(x => x.User)
                    .WithMany(x => x.Resumes)
                    .HasForeignKey(x => x.UserId)
                    .IsRequired()
                    .OnDelete(DeleteBehavior.Cascade);

                builder.HasOne(x => x.Noc)
                    .WithMany(x => x.Resumes)
                    .HasForeignKey(x => x.NocId)
                    .IsRequired(false)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            modelBuilder.Entity<Feedback>(builder =>
            {
                builder.HasOne(x => x.Resume)
                    .WithMany(x => x.Feedbacks)
                    .HasForeignKey(x => x.ResumeId)
                    .IsRequired()
                    .OnDelete(DeleteBehavior.Cascade);

                builder.HasOne(x => x.JudgingUser)
                    .WithMany(x => x.FeedbacksGiven)
                    .HasForeignKey(x => x.JudgingUserId)
                    .IsRequired(false)
                    .OnDelete(DeleteBehavior.NoAction); // nulling is handled by DeleteUserInterceptor
            });
        }
    }
}