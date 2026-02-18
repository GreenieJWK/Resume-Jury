namespace ResumeSwipingApp.Server.Models
{
    public class Feedback
    {
        public Guid Id { get; set; }

        public Guid? ResumeId { get; set; }

        public Resume? Resume { get; set; }

        public Guid? JudgingUserId { get; set; }

        public User? JudgingUser { get; set; }

        public bool IsLiked { get; set; }

        public TimeSpan ViewingDuration { get; set; }

        public double ViewingDistance { get; set; }

        public DateTimeOffset CreatedAt { get; set; }
    }
}