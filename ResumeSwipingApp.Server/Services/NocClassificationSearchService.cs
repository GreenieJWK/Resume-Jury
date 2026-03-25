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
        /// <param name="keywords">
        /// A space-separated list of keywords to search for within the definition text.
        /// If null, empty, or whitespace, the method returns an empty result.
        /// </param>
        /// <param name="take">The maximum number of results to return. Must be greater than zero.</param>
        /// <param name="cancellationToken">A cancellation token that can be used to cancel the asynchronous operation.</param>
        /// <returns>A read-only list of NOC classifications whose definitions contain all specified keywords.
        /// Returns an empty list if no matches are found or if the input is invalid.</returns>
        public Task<IReadOnlyList<NocClassification>> SearchByDefinitionAsync(
            string? keywords,
            int take = 50,
            CancellationToken cancellationToken = default)
        {
            return SearchByDefinitionCoreAsync(
                keywords: keywords,
                take: take,
                level: null,
                cancellationToken: cancellationToken);
        }

        /// <summary>
        /// Searches for NOC level 5 classifications that match the specified definition keywords.
        /// </summary>
        /// <param name="keywords">The keywords to search for within the classification definitions. Can be null or empty to return all
        /// results.</param>
        /// <param name="take">The maximum number of results to return. Must be a positive integer. The default is 50.</param>
        /// <param name="cancellationToken">A cancellation token that can be used to cancel the asynchronous operation.</param>
        /// <returns>A task that represents the asynchronous operation. The task result contains a read-only list of NOC level 5
        /// classifications matching the specified keywords. The list will be empty if no matches are found.</returns>
        public Task<IReadOnlyList<NocClassification>> SearchLevel5ByDefinitionAsync(
            string? keywords,
            int take = 50,
            CancellationToken cancellationToken = default)
        {
            return SearchByDefinitionCoreAsync(
                keywords: keywords,
                take: take,
                level: 5,
                cancellationToken: cancellationToken);
        }

        /// <summary>
        /// Searches for NOC classifications whose definitions contain all specified keywords, optionally filtered by
        /// classification level.
        /// </summary>
        /// <remarks>The search uses AND semantics: all keywords must be present in the definition for a
        /// classification to be included in the results. The search is case-insensitive and ignores duplicate
        /// keywords.</remarks>
        /// <param name="keywords">A space-separated list of keywords to search for within the definition text. If null or empty, no results
        /// are returned.</param>
        /// <param name="take">The maximum number of results to return. Must be greater than zero.</param>
        /// <param name="level">An optional classification level to filter the results. If specified, only classifications at this level are
        /// included.</param>
        /// <param name="cancellationToken">A token to monitor for cancellation requests.</param>
        /// <returns>A read-only list of NOC classifications matching all specified keywords and optional level filter, ordered
        /// by code. Returns an empty list if no matches are found or if the input is invalid.</returns>
        private async Task<IReadOnlyList<NocClassification>> SearchByDefinitionCoreAsync(
            string? keywords,
            int take,
            int? level,
            CancellationToken cancellationToken)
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

            if (level.HasValue)
            {
                query = query.Where(x => x.Level == level.Value);
            }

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
