namespace ResumeSwipingApp.Server.Models
{
    public class Resume
    {
        public Guid Id { get; set; }

        public string FileName { get; set; } = string.Empty;

        public string FriendlyName { get; set; } = string.Empty;

        public string ContentType { get; set; } = "application/octet-stream";

        public long Size { get; set; }

        public byte[] Data { get; set; } = [];

        public DateTimeOffset UploadedAt { get; set; }

        public Guid UserId { get; set; }

        public User? User { get; set; }

        public int? NocId { get; set; }

        public NocClassification? Noc { get; set; }

        public ICollection<Feedback> Feedbacks { get; set; } = new List<Feedback>();
    }
}