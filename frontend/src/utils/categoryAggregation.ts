import type { Asset } from '../types';

/**
 * Aggregated category data structure for Category View
 */
export interface AggregatedCategory {
  category: string;
  assetCount: number;
  impressions: number;
  opportunities: number;
  efficiency: number;
  richMetricsCount: number; // Number of assets with hasRichMetrics: true
  // Rich Metrics (optional, null when no assets have rich metrics)
  clicks?: number | null;
  conversions?: number | null;
  ctr?: number | null; // Average Click-Through Rate (%)
  cvr?: number | null; // Average Conversion Rate (%)
  cpc?: number | null; // Average Cost Per Click ($)
  cpa?: number | null; // Average Cost Per Acquisition ($)
  revenue?: number | null; // Total Revenue
  spend?: number | null; // Total Spend
  roas?: number | null; // Average Return on Ad Spend
}

/**
 * Aggregates assets by category, calculating base and rich metrics
 *
 * Base metrics (always calculated):
 * - assetCount: Count of assets in category
 * - impressions: Sum of all asset impressions
 * - opportunities: Sum of all asset opportunities
 * - efficiency: Average efficiency across all assets
 *
 * Rich metrics (only when hasRichMetrics: true):
 * - Summed: clicks, conversions, revenue, spend
 * - Averaged: ctr, cvr, cpc, cpa, roas (excludes null values)
 *
 * @param assets - Array of assets to aggregate
 * @returns Array of aggregated category data
 */
export function aggregateByCategory(assets: Asset[]): AggregatedCategory[] {
  const categoryMap = new Map<string, Asset[]>();

  // Group assets by category
  assets.forEach(asset => {
    if (!categoryMap.has(asset.category)) {
      categoryMap.set(asset.category, []);
    }
    categoryMap.get(asset.category)!.push(asset);
  });

  // Aggregate each category
  return Array.from(categoryMap.entries()).map(([category, categoryAssets]) => {
    const assetCount = categoryAssets.length;
    const richMetricsCount = categoryAssets.filter(a => a.hasRichMetrics).length;

    // Base metrics (always calculated)
    const impressions = categoryAssets.reduce((sum, a) => sum + a.impressions, 0);
    const opportunities = categoryAssets.reduce((sum, a) => sum + a.opportunities, 0);
    const efficiency = categoryAssets.reduce((sum, a) => sum + a.efficiency, 0) / assetCount;

    // Rich metrics (only if any assets have them)
    const richAssets = categoryAssets.filter(a => a.hasRichMetrics);

    let clicks = null;
    let conversions = null;
    let ctr = null;
    let cvr = null;
    let cpc = null;
    let cpa = null;
    let revenue = null;
    let spend = null;
    let roas = null;

    if (richAssets.length > 0) {
      // Summed metrics (treat null as 0)
      clicks = richAssets.reduce((sum, a) => sum + (a.clicks || 0), 0);
      conversions = richAssets.reduce((sum, a) => sum + (a.conversions || 0), 0);
      revenue = richAssets.reduce((sum, a) => sum + (a.revenue || 0), 0);
      spend = richAssets.reduce((sum, a) => sum + (a.spend || 0), 0);

      // Averaged metrics (exclude nulls)
      const validCtr = richAssets.filter(a => a.ctr !== null && a.ctr !== undefined).map(a => a.ctr!);
      const validCvr = richAssets.filter(a => a.cvr !== null && a.cvr !== undefined).map(a => a.cvr!);
      const validCpc = richAssets.filter(a => a.cpc !== null && a.cpc !== undefined).map(a => a.cpc!);
      const validCpa = richAssets.filter(a => a.cpa !== null && a.cpa !== undefined).map(a => a.cpa!);
      const validRoas = richAssets.filter(a => a.roas !== null && a.roas !== undefined).map(a => a.roas!);

      ctr = validCtr.length > 0 ? validCtr.reduce((sum, v) => sum + v, 0) / validCtr.length : null;
      cvr = validCvr.length > 0 ? validCvr.reduce((sum, v) => sum + v, 0) / validCvr.length : null;
      cpc = validCpc.length > 0 ? validCpc.reduce((sum, v) => sum + v, 0) / validCpc.length : null;
      cpa = validCpa.length > 0 ? validCpa.reduce((sum, v) => sum + v, 0) / validCpa.length : null;
      roas = validRoas.length > 0 ? validRoas.reduce((sum, v) => sum + v, 0) / validRoas.length : null;
    }

    return {
      category,
      assetCount,
      impressions,
      opportunities,
      efficiency,
      richMetricsCount,
      clicks,
      conversions,
      ctr,
      cvr,
      cpc,
      cpa,
      revenue,
      spend,
      roas
    };
  });
}
