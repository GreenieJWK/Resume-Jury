using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Data;
using ResumeSwipingApp.Server.Models;

namespace ResumeSwipingApp.Server.Helpers
{
    public static class NocHierarchyHelper
    {
        // This helper class provides methods to navigate the NOC classification hierarchy.
        // The NOC code structure is hierarchical, where each level adds a digit to the code.

        /// <summary>
        /// Asynchronously retrieves the parent classification of the specified NOC classification based on its
        /// hierarchical code.
        /// </summary>
        /// <remarks>The parent is determined by removing the last digit from the NOC code. If the
        /// specified classification is at the top level (code length is 1), the method returns null.</remarks>
        /// <param name="db">The database context used to access NOC classifications.</param>
        /// <param name="noc">The NOC classification for which to find the parent classification. Must not be null.</param>
        /// <returns>A task that represents the asynchronous operation. The task result contains the parent NOC classification if
        /// one exists; otherwise, null.</returns>
        public static async Task<NocClassification?> GetParentAsync(
            this AppDbContext db, NocClassification noc)
        {
            if (noc.Code.Length <= 1)
                return null;

            var parentCode = noc.Code[..^1]; // Remove last digit
            return await db.NocClassifications
                .FirstOrDefaultAsync(n => n.Code == parentCode);
        }

        /// <summary>
        /// Asynchronously retrieves the immediate child classifications of the specified NOC classification from the
        /// database.
        /// </summary>
        /// <param name="db">The database context used to access NOC classification data. Cannot be null.</param>
        /// <param name="noc">The parent NOC classification for which to retrieve child classifications. Cannot be null.</param>
        /// <returns>A task that represents the asynchronous operation. The task result contains a list of child NOC
        /// classifications. The list is empty if no child classifications are found.</returns>
        public static async Task<List<NocClassification>> GetChildrenAsync(
            this AppDbContext db, NocClassification noc)
        {
            return await db.NocClassifications
                .Where(n => n.Code.StartsWith(noc.Code) && n.Level == noc.Level + 1)
                .ToListAsync();
        }

        /// <summary>
        /// Asynchronously retrieves the broadest (Level 1) NOC classification ancestor for the specified
        /// classification.
        /// </summary>
        /// <remarks>Use this method to obtain the top-level NOC category associated with a given
        /// classification. The broad category is determined by progressively trimming the code until the highest-level
        /// ancestor is found.</remarks>
        /// <param name="db">The database context used to query NOC classifications.</param>
        /// <param name="noc">The NOC classification for which to find the broad category ancestor.</param>
        /// <returns>A task that represents the asynchronous operation. The task result contains the broadest NOC classification
        /// ancestor if found; otherwise, null.</returns>
        public static async Task<NocClassification?> GetBroadCategoryAsync(
            this AppDbContext db, NocClassification noc)
        {
            // Get the top-level (Level 1) ancestor
            var currentCode = noc.Code;

            while (currentCode.Length > 1)
            {
                currentCode = currentCode[..^1];
            }

            return await db.NocClassifications
                .FirstOrDefaultAsync(n => n.Code == currentCode);
        }
    }
}
