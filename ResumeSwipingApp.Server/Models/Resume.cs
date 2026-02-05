namespace ResumeSwipingApp.Server.Models
{
    public class Resume
    {
        public Guid Id { get; set; }

        public string FileName { get; set; } = string.Empty;

        public string ContentType { get; set; } = "application/octet-stream";

        public long Size { get; set; }

        public byte[] Data { get; set; } = Array.Empty<byte>();

        public DateTimeOffset UploadedAt { get; set; }
    }
}