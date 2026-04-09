using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ResumeSwipingApp.Server.Services;

namespace ResumeSwipingApp.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class NocClassificationsController(NocClassificationSearchService nocSearchService) : ControllerBase
    {
        private readonly NocClassificationSearchService _nocSearchService = nocSearchService;

        public sealed record NocClassificationSearchResultDto(string Code, string Title);

        /// <summary>
        /// Searches for NOC classifications that match the specified keywords and returns a list of search results.
        /// At the moment, it will only return level 5 classifications.
        /// </summary>
        /// <remarks>The number of results is clamped between 1 and 100 to prevent excessive data
        /// retrieval.</remarks>
        /// <param name="keywords">The keywords to search for within NOC classification definitions. If null or whitespace, an empty result is
        /// returned.</param>
        /// <param name="take">The maximum number of results to return. Must be between 1 and 100. Defaults to 50.</param>
        /// <param name="cancellationToken">A token to monitor for cancellation requests.</param>
        /// <returns>An action result containing a read-only list of NOC classification search result DTOs that match the search
        /// criteria. Returns an empty list if no matches are found or if keywords are not provided.</returns>
        [HttpGet("search")]
        public async Task<ActionResult<IReadOnlyList<NocClassificationSearchResultDto>>> Search(
            [FromQuery] string? keywords,
            [FromQuery] int take = 50,
            CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(keywords))
            {
                return Ok(Array.Empty<NocClassificationSearchResultDto>());
            }

            var normalizedTake = Math.Clamp(take, 1, 100);

            var raw = await _nocSearchService.SearchLevel5ByDefinitionAsync(
                keywords,
                take: normalizedTake,
                cancellationToken: cancellationToken);

            var results = raw
                .Select(x => new NocClassificationSearchResultDto(x.Code, x.Title))
                .ToList();

            return Ok(results);
        }
    }
}
