/**
 * Data Transformation Utilities
 * Converts existing data types to new Asset format for adaptive table
 */

import type { HeadlineData, Asset } from '../types';

/**
 * Converts HeadlineData to Asset format
 * Used to bridge existing data with new adaptive table component
 * @param headline - HeadlineData object
 * @param hasRichMetrics - Whether this asset has rich metrics available
 * @param richMetricsData - Optional rich metrics data
 * @returns Asset object
 */
export function headlineToAsset(
  headline: HeadlineData,
  hasRichMetrics: boolean = false,
  richMetricsData?: {
    clicks?: number;
    conversions?: number;
    ctr?: number;
    cvr?: number;
    cpc?: number;
    cpa?: number;
    revenue?: number;
    spend?: number;
    roas?: number;
  }
): Asset {
  return {
    id: headline.id,
    text: headline.text,
    adId: headline.adId,
    adGroup: headline.adGroup,
    impressions: headline.impressions,
    opportunities: headline.opportunities,
    efficiency: headline.efficiency,
    hasRichMetrics: headline.hasRichMetrics ?? hasRichMetrics,
    clicks: headline.clicks ?? richMetricsData?.clicks ?? null,
    conversions: headline.conversions ?? richMetricsData?.conversions ?? null,
    ctr: headline.ctr ?? richMetricsData?.ctr ?? null,
    cvr: headline.cvr ?? richMetricsData?.cvr ?? null,
    cpc: headline.cpc ?? richMetricsData?.cpc ?? null,
    cpa: headline.cpa ?? richMetricsData?.cpa ?? null,
    revenue: headline.revenue ?? richMetricsData?.revenue ?? null,
    spend: headline.spend ?? richMetricsData?.spend ?? null,
    roas: headline.roas ?? richMetricsData?.roas ?? null
  };
}

/**
 * Converts array of HeadlineData to Asset array
 * @param headlines - Array of HeadlineData
 * @returns Array of Asset objects
 */
export function headlinesToAssets(headlines: HeadlineData[]): Asset[] {
  return headlines.map(h => headlineToAsset(h, false));
}
