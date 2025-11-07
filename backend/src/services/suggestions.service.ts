/**
 * Suggestions Service
 *
 * Service layer for replacement suggestions with de-duplication logic.
 * Provides data-driven suggestions based on aggregated asset performance.
 *
 * Responsibilities:
 * - Generate aggregated assets from loaded data
 * - Sort by optimization metric
 * - Fetch ad context for de-duplication
 * - Return deduplicated suggestions or empty state message
 */

import type { AggregatedAsset, Asset, OptimizationMetric } from '../../../types/models.js';
import { getAdContext } from './ads.service.js';
import { getAssets } from './assets.service.js';
import { deduplicateSuggestions } from '../utils/deduplicate.js';

let aggregatedAssetsCache: AggregatedAsset[] | null = null;

/**
 * Generate aggregated assets from loaded assets data
 * Groups assets by assetTextId and aggregates metrics across all ads
 * Uses in-memory cache after first computation
 */
function generateAggregatedAssets(): AggregatedAsset[] {
  if (aggregatedAssetsCache) {
    return aggregatedAssetsCache;
  }

  // Get all assets from loaded data
  const assets = getAssets();

  // Group assets by assetTextId
  const groupedAssets = new Map<number, Asset[]>();

  for (const asset of assets) {
    const existing = groupedAssets.get(asset.assetTextId) || [];
    existing.push(asset);
    groupedAssets.set(asset.assetTextId, existing);
  }

  // Aggregate metrics for each group
  const aggregatedAssets: AggregatedAsset[] = [];

  groupedAssets.forEach((assetGroup, assetTextId) => {
    // Take representative metadata from first occurrence
    const firstAsset = assetGroup[0];

    // Sum metrics across all ads
    const totals = assetGroup.reduce((acc, asset) => ({
      impressions: acc.impressions + asset.impressions,
      clicks: acc.clicks + asset.clicks,
      conversions: acc.conversions + asset.conversions,
      cost: acc.cost + asset.cost,
      revenue: acc.revenue + asset.revenue,
    }), { impressions: 0, clicks: 0, conversions: 0, cost: 0, revenue: 0 });

    // Calculate derived metrics from aggregated totals
    const ctr = totals.impressions > 0 ? (totals.clicks / totals.impressions) * 100 : 0;
    const cvr = totals.clicks > 0 ? (totals.conversions / totals.clicks) * 100 : 0;
    const cpc = totals.clicks > 0 ? totals.cost / totals.clicks : 0;
    const cpa = totals.conversions > 0 ? totals.cost / totals.conversions : 0;
    const roas = totals.cost > 0 ? totals.revenue / totals.cost : 0;

    // Collect unique ad IDs
    const adIds = [...new Set(assetGroup.map(a => a.adId))];

    // Create aggregated asset
    aggregatedAssets.push({
      assetTextId,
      assetText: firstAsset.assetText,
      assetType: firstAsset.assetType,
      impressions: totals.impressions,
      clicks: totals.clicks,
      ctr,
      conversions: totals.conversions,
      cvr,
      cpc,
      cpa,
      cost: totals.cost,
      revenue: totals.revenue,
      roas,
      adsAffected: adIds.length,
      adIds,
      campaign: firstAsset.campaign,
      adGroup: firstAsset.adGroup,
    });
  });

  // Cache the results
  aggregatedAssetsCache = aggregatedAssets;

  return aggregatedAssetsCache;
}

/**
 * Sort aggregated assets by optimization metric
 *
 * @param assets - Array of aggregated assets
 * @param metric - Optimization metric to sort by
 * @returns Sorted array (optimized order based on metric type)
 */
function sortByMetric(
  assets: AggregatedAsset[],
  metric: OptimizationMetric
): AggregatedAsset[] {
  const metricMap: Record<OptimizationMetric, keyof AggregatedAsset> = {
    'Impressions': 'impressions',
    'Clicks': 'clicks',
    'Conversions': 'conversions',
    'CTR': 'ctr',
    'ROAS': 'roas',
    'CVR': 'cvr',
    'CPC': 'cpc',
    'CPA': 'cpa',
    'Revenue': 'revenue',
    'Spend': 'cost',
  };

  const field = metricMap[metric];

  // For cost metrics (CPC, CPA, Spend), lower is better - sort ascending
  // For all other metrics, higher is better - sort descending
  const isLowerBetter = metric === 'CPC' || metric === 'CPA' || metric === 'Spend';

  return [...assets].sort((a, b) => {
    const aVal = a[field] as number;
    const bVal = b[field] as number;
    return isLowerBetter ? (aVal - bVal) : (bVal - aVal);
  });
}

/**
 * Response structure for suggestions
 */
export interface SuggestionsResponse {
  suggestions: AggregatedAsset[];
  message?: string;
}

/**
 * Get replacement suggestions with de-duplication
 *
 * @param adId - Target ad ID
 * @param optimizationMetric - Metric to optimize for
 * @param limit - Maximum number of suggestions to return (default: 10)
 * @returns Suggestions response with assets or empty state message
 *
 * @example
 * const result = await getSuggestions("100404", "ROAS", 10);
 * // Returns: { suggestions: [...], message?: "..." }
 */
export async function getSuggestions(
  adId: string,
  optimizationMetric: OptimizationMetric,
  limit: number = 10
): Promise<SuggestionsResponse> {
  const startTime = Date.now();

  // Generate and sort aggregated assets
  const aggregatedAssets = generateAggregatedAssets();
  const sortedAssets = sortByMetric(aggregatedAssets, optimizationMetric);

  // Fetch ad context for de-duplication
  const adContext = await getAdContext(adId);

  if (!adContext) {
    console.warn(`⚠️  Ad context not found for adId=${adId}`);
    return {
      suggestions: [],
      message: `Ad not found: ${adId}`
    };
  }

  // Apply de-duplication
  const deduplicated = deduplicateSuggestions(sortedAssets, adContext);

  // Limit to requested number of suggestions
  const suggestions = deduplicated.slice(0, limit);

  const duration = Date.now() - startTime;

  // Handle edge case: no valid suggestions available
  if (suggestions.length === 0) {
    console.warn(`⚠️  No suggestions available after de-duplication for adId=${adId}`);
    return {
      suggestions: [],
      message: 'No valid suggestions available. All top performers already exist in this ad.'
    };
  }

  console.log(
    `✓ Generated ${suggestions.length} suggestions for adId=${adId} ` +
    `(metric=${optimizationMetric}, ${duration}ms, deduplicated ${sortedAssets.length - deduplicated.length} assets)`
  );

  return {
    suggestions
  };
}
