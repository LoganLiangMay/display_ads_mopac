/**
 * De-duplication Utility
 *
 * Filters out suggestions that already exist in the target ad to ensure
 * all suggestions are genuinely new options for the user.
 *
 * Key Behavior:
 * - Compares by assetTextId (unique identifier for asset text)
 * - Assets with identical text in the same ad are filtered out
 * - Assets with similar text across different ads are acceptable (not filtered)
 * - Preserves original sort order (by optimization metric)
 */

import type { AggregatedAsset, AdContext } from '../../../types/models.js';

/**
 * Remove suggestions that already exist in the target ad
 *
 * @param suggestions - Array of aggregated assets sorted by optimization metric
 * @param adContext - Context of the target ad (contains existing asset IDs)
 * @returns Filtered array of suggestions (excludes assets already in ad)
 *
 * @example
 * const suggestions = [
 *   { assetTextId: 1001, assetText: "Free Shipping", ... },
 *   { assetTextId: 1002, assetText: "Buy Now", ... },
 *   { assetTextId: 1003, assetText: "Save 50%", ... }
 * ];
 *
 * const adContext = {
 *   adId: "100404",
 *   assetIds: [1001, 1003], // Ad already has "Free Shipping" and "Save 50%"
 *   campaign: "Spring Sale",
 *   adGroup: "Search - Brand"
 * };
 *
 * const result = deduplicateSuggestions(suggestions, adContext);
 * // Returns: [{ assetTextId: 1002, assetText: "Buy Now", ... }]
 */
export function deduplicateSuggestions(
  suggestions: AggregatedAsset[],
  adContext: AdContext
): AggregatedAsset[] {
  // Filter out suggestions whose assetTextId is already in the ad
  const deduplicated = suggestions.filter(
    suggestion => !adContext.assetIds.includes(suggestion.assetTextId)
  );

  return deduplicated;
}
