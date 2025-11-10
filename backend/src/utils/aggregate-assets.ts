import { Asset, AggregatedAsset } from '../../../types/models.js';

/**
 * Aggregate Assets by Asset Text ID
 *
 * Groups assets by their assetTextId and aggregates performance metrics across
 * all ads where each unique asset appears. This prevents cherry-picking by showing
 * true cross-ad performance instead of individual ad performance.
 *
 * Anti-Cherry-Picking Strategy:
 * If "Free Shipping Today" appears in 12 ads, the aggregated metrics represent
 * total performance across ALL 12 ads:
 * - Aggregate CTR = Total Clicks (all 12 ads) / Total Impressions (all 12 ads)
 * - Aggregate CVR = Total Conversions (all 12 ads) / Total Clicks (all 12 ads)
 * - Aggregate ROAS = Total Revenue (all 12 ads) / Total Cost (all 12 ads)
 *
 * @param assets - Array of individual asset entries from assets.json
 * @returns Array of aggregated assets, one per unique assetTextId
 *
 * @example
 * ```typescript
 * import assetsData from '../data/assets.json';
 * import { aggregateAssets } from './aggregate-assets';
 *
 * const aggregated = aggregateAssets(assetsData);
 * console.log(`Aggregated ${aggregated.length} unique assets`);
 * ```
 */
export function aggregateAssets(assets: Asset[]): AggregatedAsset[] {
  // Step 1: Group assets by assetText (the actual headline text)
  // NOTE: assetTextId is broken in the data - same headlines have different IDs
  const groupedAssets = new Map<string, Asset[]>();

  for (const asset of assets) {
    const existing = groupedAssets.get(asset.assetText);
    if (existing) {
      existing.push(asset);
    } else {
      groupedAssets.set(asset.assetText, [asset]);
    }
  }

  // Step 2: Aggregate metrics for each group
  const aggregated: AggregatedAsset[] = [];

  for (const [assetText, assetGroup] of groupedAssets.entries()) {
    // Use first occurrence for representative metadata
    const firstAsset = assetGroup[0];

    // Sum totals across all ads
    let totalImpressions = 0;
    let totalClicks = 0;
    let totalConversions = 0;
    let totalCost = 0;
    let totalRevenue = 0;
    const adIds: number[] = [];

    for (const asset of assetGroup) {
      totalImpressions += asset.impressions;
      totalClicks += asset.clicks;
      totalConversions += asset.conversions;
      totalCost += asset.cost;
      totalRevenue += asset.revenue;
      adIds.push(asset.adId);
    }

    // Calculate aggregated rates from totals
    const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
    const cvr = totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0;
    const roas = totalCost > 0 ? totalRevenue / totalCost : 0;
    const cpc = totalClicks > 0 ? totalCost / totalClicks : 0;
    const cpa = totalConversions > 0 ? totalCost / totalConversions : 0;
    const costPerConversion = totalConversions > 0 ? totalCost / totalConversions : 0;
    const revenuePerConversion = totalConversions > 0 ? totalRevenue / totalConversions : 0;

    // Build aggregated asset entry
    const aggregatedAsset: AggregatedAsset = {
      assetTextId: firstAsset.assetTextId, // Use first occurrence's ID (representative value)
      assetText: firstAsset.assetText,
      assetType: firstAsset.assetType,
      impressions: totalImpressions,
      clicks: totalClicks,
      ctr: parseFloat(ctr.toFixed(2)),
      conversions: totalConversions,
      cvr: parseFloat(cvr.toFixed(2)),
      cpc: parseFloat(cpc.toFixed(2)),
      cpa: parseFloat(cpa.toFixed(2)),
      costPerConversion: parseFloat(costPerConversion.toFixed(2)),
      revenuePerConversion: parseFloat(revenuePerConversion.toFixed(2)),
      cost: parseFloat(totalCost.toFixed(2)),
      revenue: parseFloat(totalRevenue.toFixed(2)),
      roas: parseFloat(roas.toFixed(2)),
      adsAffected: adIds.length,
      adIds: adIds,
      campaign: firstAsset.campaign,
      adGroup: firstAsset.adGroup,
    };

    aggregated.push(aggregatedAsset);
  }

  // Sort by assetText for consistency
  return aggregated.sort((a, b) => a.assetText.localeCompare(b.assetText));
}
