namespace ResumeSwipingApp.Server.Models
{
    public class NocClassification
    {
        public int Id { get; set; }

        public string Code { get; set; } = string.Empty;

        public string Title { get; set; } = string.Empty;

        public string Definition { get; set; } = string.Empty;

        public int Level { get; set; }

        public string HierarchicalStructure { get; set; } = string.Empty;

        // Navigation property
        public ICollection<Resume> Resumes { get; set; } = [];
    }
}