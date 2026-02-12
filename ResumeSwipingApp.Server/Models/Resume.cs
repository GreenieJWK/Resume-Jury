namespace ResumeSwipingApp.Server.Models
{

    // this determines the shape of resume both as an object here and also in the database
    public class Resume
    {
        public Guid Id { get; set; }

        public string FileName { get; set; } = string.Empty;

        public string ContentType { get; set; } = "application/octet-stream";

        public long Size { get; set; }

        public byte[] Data { get; set; } = [];

        public DateTimeOffset UploadedAt { get; set; }

        public Guid UserId { get; set; }

        public User? User { get; set; }

        public List<Feedback> Feedbacks { get; set; } = new List<Feedback>();
    }
}