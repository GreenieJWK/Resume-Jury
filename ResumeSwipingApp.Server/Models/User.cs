namespace ResumeSwipingApp.Server.Models
{
    public class User
    {
        public Guid Id { get; set; }

        public string Email { get; set; } = string.Empty;

        public string GoogleSub { get; set; } = string.Empty;

        public DateTimeOffset LastResumesView { get; set; } = DateTimeOffset.MinValue;

        public List<Resume> Resumes { get; set; } = new List<Resume>();

        public List<Feedback> FeedbacksGiven { get; set; } = new List<Feedback>();
    }
}