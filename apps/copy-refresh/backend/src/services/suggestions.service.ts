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
// Note: This creates a safe circular dependency with assets.service.ts
// It's safe because: (1) ES modules handle this gracefully, (2) only runtime function calls cross services
import { getAssets, getCacheMetadata } from './assets.service.js';
import { deduplicateSuggestions } from '../utils/deduplicate.js';
import { config } from '../config.js';
import { cacheGet, cacheSet, cacheDelete } from './cache.service.js';

const CACHE_KEY = 'assets:aggregated';
const METADATA_CACHE_KEY = 'assets:metadata';

/**
 * Clear the aggregated assets cache in Redis
 * Called when underlying assets data is reloaded to ensure fresh data
 */
export async function clearAggregatedCache(): Promise<void> {
  await cacheDelete(CACHE_KEY);
  console.log('[CACHE] Aggregated assets cache cleared');
}

/**
 * Metric threshold configuration
 * Defines minimum quality thresholds for each optimization metric
 */
interface MetricThresholds {
  ctr?: number;      // CTR threshold (percentage, e.g., 3.0 = 3%)
  roas?: number;     // ROAS threshold (ratio, e.g., 2.0 = 2x return)
  cvr?: number;      // CVR threshold (percentage, e.g., 1.0 = 1%)
  cpc?: number;      // CPC threshold (dollars, e.g., 2.0 = $2.00 max)
  cpa?: number;      // CPA threshold (dollars, e.g., 50.0 = $50.00 max)
  impressions?: number;  // Minimum impressions
  clicks?: number;       // Minimum clicks (sample size)
  conversions?: number;  // Minimum conversions
  revenue?: number;      // Minimum revenue
}

/**
 * Get default threshold values based on optimization metric
 *
 * @param metric - The optimization metric to get thresholds for
 * @returns Default threshold configuration for the metric
 */
function getDefaultThresholds(metric: OptimizationMetric): MetricThresholds {
  const minSampleSize = config.suggestions.minSampleSize;

  // Base thresholds that apply to all metrics
  const baseThresholds: MetricThresholds = {
    clicks: minSampleSize,  // Minimum sample size for statistical validity
  };

  // Metric-specific thresholds - CLICKS VOLUME ONLY
  const metricThresholds: Record<OptimizationMetric, MetricThresholds> = {
    'CTR': { clicks: 100 },           // Volume check only
    'ROAS': { clicks: 100 },          // Volume check only
    'CVR': { clicks: 100 },           // Volume check only
    'CPC': { clicks: 100 },           // Volume check only
    'CPA': { clicks: 100 },           // Volume check only
    'Impressions': { clicks: 100 },   // Volume check only
    'Clicks': { clicks: Math.max(minSampleSize, 100) },  // Volume check only
    'Conversions': { clicks: 100 },   // Volume check only
    'Revenue': { clicks: 100 },       // Volume check only
    'Revenue Per Conversion': {},     // No additional thresholds
    'Cost': {},  // No additional thresholds
  };

  return {
    ...baseThresholds,
    ...metricThresholds[metric],
  };
}

/**
 * Generate aggregated assets from loaded assets data
 * Groups assets by assetTextId and aggregates metrics across all ads
 * Uses Redis cache after first computation
 */
async function generateAggregatedAssets(): Promise<AggregatedAsset[]> {
  // Check Redis cache first
  const cachedAggregatedAssets = await cacheGet(CACHE_KEY) as AggregatedAsset[] | null;
  if (cachedAggregatedAssets) {
    return cachedAggregatedAssets;
  }

  // Get all assets from loaded data
  const assets = await getAssets();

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
    const costPerConversion = totals.conversions > 0 ? totals.cost / totals.conversions : 0;
    const revenuePerConversion = totals.conversions > 0 ? totals.revenue / totals.conversions : 0;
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
      costPerConversion,
      revenuePerConversion,
      cost: totals.cost,
      revenue: totals.revenue,
      roas,
      adsAffected: adIds.length,
      adIds,
      campaign: firstAsset.campaign,
      adGroup: firstAsset.adGroup,
    });
  });

  // Store in Redis cache with TTL
  await cacheSet(CACHE_KEY, aggregatedAssets, config.redis.ttl);

  // Update metadata with totalUniqueHeadlines
  const metadata = await getCacheMetadata();
  if (metadata) {
    metadata.totalUniqueHeadlines = aggregatedAssets.length;
    await cacheSet(METADATA_CACHE_KEY, metadata, config.redis.ttl);
  }

  return aggregatedAssets;
}

/**
 * Filter aggregated assets by metric thresholds
 *
 * @param assets - Array of aggregated assets
 * @param metric - Optimization metric being used
 * @param thresholds - Threshold configuration to apply
 * @returns Filtered array of assets meeting quality thresholds
 */
function filterByThresholds(
  assets: AggregatedAsset[],
  metric: OptimizationMetric,
  thresholds: MetricThresholds
): AggregatedAsset[] {
  // Determine which metrics have "lower is better" semantics
  const isLowerBetter = metric === 'CPC' || metric === 'CPA' || metric === 'Cost';

  return assets.filter(asset => {
    // Apply minimum sample size filter (clicks)
    if (thresholds.clicks && asset.clicks < thresholds.clicks) {
      return false;
    }

    // Apply metric-specific thresholds
    if (thresholds.ctr !== undefined && asset.ctr < thresholds.ctr) {
      return false;
    }
    if (thresholds.roas !== undefined && asset.roas < thresholds.roas) {
      return false;
    }
    if (thresholds.cvr !== undefined && asset.cvr < thresholds.cvr) {
      return false;
    }
    if (thresholds.impressions !== undefined && asset.impressions < thresholds.impressions) {
      return false;
    }
    if (thresholds.conversions !== undefined && asset.conversions < thresholds.conversions) {
      return false;
    }
    if (thresholds.revenue !== undefined && asset.revenue < thresholds.revenue) {
      return false;
    }

    // For "lower is better" metrics (CPC, CPA), filter out assets above threshold
    if (thresholds.cpc !== undefined) {
      if (asset.cpc > thresholds.cpc) {
        return false;
      }
    }
    if (thresholds.cpa !== undefined) {
      if (asset.cpa > thresholds.cpa) {
        return false;
      }
    }

    return true;
  });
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
    'Revenue Per Conversion': 'revenuePerConversion',
    'Revenue': 'revenue',
    'Cost': 'cost',
  };

  const field = metricMap[metric];

  // For cost metrics (CPC, CPA, Cost), lower is better - sort ascending
  // For all other metrics, higher is better - sort descending
  const isLowerBetter = metric === 'CPC' || metric === 'CPA' || metric === 'Cost';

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
  const filterFirstEnabled = config.suggestions.filterFirstEnabled;
  const candidateLimit = config.suggestions.candidateLimit;

  // Generate aggregated assets
  const aggregatedAssets = await generateAggregatedAssets();
  const candidateCountBefore = aggregatedAssets.length;

  let sortedAssets: AggregatedAsset[];
  let filterTime = 0;
  let candidateCountAfter = candidateCountBefore;

  if (filterFirstEnabled) {
    // ===== NEW: FILTER-FIRST PATTERN =====
    const filterStartTime = Date.now();

    // Step 1: Apply metric threshold filtering BEFORE sorting
    const thresholds = getDefaultThresholds(optimizationMetric);
    const filteredAssets = filterByThresholds(aggregatedAssets, optimizationMetric, thresholds);

    // Step 2: Sort filtered assets by optimization metric
    const sorted = sortByMetric(filteredAssets, optimizationMetric);

    // Step 3: Limit to top N candidates before any AI scoring
    sortedAssets = sorted.slice(0, candidateLimit);

    filterTime = Date.now() - filterStartTime;
    candidateCountAfter = sortedAssets.length;

    console.log(
      `🔍 Filter-first: ${candidateCountBefore} → ${candidateCountAfter} candidates ` +
      `(filtered in ${filterTime}ms, limit=${candidateLimit})`
    );
  } else {
    // ===== LEGACY PATH: Sort all assets without filtering =====
    sortedAssets = sortByMetric(aggregatedAssets, optimizationMetric);
  }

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

  const totalTime = Date.now() - startTime;

  // Handle edge case: no valid suggestions available
  if (suggestions.length === 0) {
    console.warn(`⚠️  No suggestions available after de-duplication for adId=${adId}`);
    return {
      suggestions: [],
      message: 'No valid suggestions available. All top performers already exist in this ad.'
    };
  }

  // Logging with timing metrics
  if (filterFirstEnabled) {
    console.log(
      `✓ Generated ${suggestions.length} suggestions for adId=${adId} ` +
      `(metric=${optimizationMetric}, filter_time=${filterTime}ms, total_time=${totalTime}ms, ` +
      `before_filter=${candidateCountBefore}, after_filter=${candidateCountAfter}, ` +
      `deduplicated=${sortedAssets.length - deduplicated.length})`
    );
  } else {
    console.log(
      `✓ Generated ${suggestions.length} suggestions for adId=${adId} ` +
      `(metric=${optimizationMetric}, total_time=${totalTime}ms, ` +
      `deduplicated=${sortedAssets.length - deduplicated.length})`
    );
  }

  return {
    suggestions
  };
}
