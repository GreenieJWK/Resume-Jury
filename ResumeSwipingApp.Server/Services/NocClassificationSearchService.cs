using Microsoft.EntityFrameworkCore;
using ResumeSwipingApp.Server.Data;
using ResumeSwipingApp.Server.Models;

namespace ResumeSwipingApp.Server.Services
{
    public class NocClassificationSearchService(AppDbContext dbContext)
    {
        private readonly AppDbContext _dbContext = dbContext;

        /// <summary>
        /// Searches for NOC classifications whose definitions contain all specified keywords.
        /// </summary>
        /// <remarks>The search uses case-insensitive matching and requires that all keywords appear in
        /// the definition. Results are ordered by classification code.</remarks>
        /// <param name="keywords">A space-separated list of keywords to search for within the definition text. If null, empty, or whitespace,
        /// the method returns an empty result.</param>
        /// <param name="take">The maximum number of results to return. Must be greater than zero.</param>
        /// <param name="cancellationToken">A cancellation token that can be used to cancel the asynchronous operation.</param>
        /// <returns>A read-only list of NOC classifications whose definitions contain all specified keywords. Returns an empty
        /// list if no matches are found or if the input is invalid.</returns>
        public async Task<IReadOnlyList<NocClassification>> SearchByDefinitionAsync(
            string? keywords,
            int take = 50,
            CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(keywords) || take <= 0)
            {
                return [];
            }

            var terms = keywords
                .Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToArray();

            if (terms.Length == 0)
            {
                return [];
            }

            IQueryable<NocClassification> query = _dbContext.NocClassifications.AsNoTracking();

            // AND semantics: every keyword must exist in Definition
            foreach (var term in terms)
            {
                var pattern = $"%{term}%";
                query = query.Where(x => EF.Functions.Like(x.Definition, pattern));
            }

            return await query
                .OrderBy(x => x.Code)
                .Take(take)
                .ToListAsync(cancellationToken);
        }
    }
}
