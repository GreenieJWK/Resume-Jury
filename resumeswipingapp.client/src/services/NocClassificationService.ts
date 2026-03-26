// Responsible for calling the API to search for NOC classification based on keyword.
// The search is limited to level 5 classifications and returns a list of matching results with their codes and definitions.

import type { NocClassificationSearchResultDto } from '../types/noc-classification-search-result-dto';
import { apiFetch } from '../utils/api';

class NocClassificationService {
    static async searchLevel5ByDefinition(
        keywords: string,
        take = 50
    ): Promise<NocClassificationSearchResultDto[]> {
        const normalizedKeywords = keywords.trim();

        if (!normalizedKeywords) {
            return [];
        }

        const normalizedTake = Math.min(100, Math.max(1, take));
        const query = new URLSearchParams({
            keywords: normalizedKeywords,
            take: normalizedTake.toString(),
        });

        return await apiFetch<NocClassificationSearchResultDto[]>(
            `/api/NocClassifications/search?${query.toString()}`
        );
    }
}

export default NocClassificationService;