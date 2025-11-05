/**
 * Data Transformation Utilities
 * Converts existing data types to new Asset format for adaptive table
 */

import type { HeadlineData, CategoryData, Asset } from '../types';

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
    category: headline.category,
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
 * Converts CategoryData to Asset format
 * Used for category aggregation view
 * @param category - CategoryData object
 * @param hasRichMetrics - Whether aggregated metrics include rich data
 * @param richMetricsData - Optional aggregated rich metrics
 * @returns Asset object representing the category
 */
export function categoryToAsset(
  category: CategoryData,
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
    id: `category-${category.category}`,
    text: category.category,
    category: category.category,
    adId: 'N/A',
    adGroup: 'N/A',
    impressions: category.impressions,
    opportunities: category.opportunities,
    efficiency: category.efficiency,
    hasRichMetrics,
    clicks: richMetricsData?.clicks ?? null,
    conversions: richMetricsData?.conversions ?? null,
    ctr: richMetricsData?.ctr ?? null,
    cvr: richMetricsData?.cvr ?? null,
    cpc: richMetricsData?.cpc ?? null,
    cpa: richMetricsData?.cpa ?? null,
    revenue: richMetricsData?.revenue ?? null,
    spend: richMetricsData?.spend ?? null,
    roas: richMetricsData?.roas ?? null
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

/**
 * Converts array of CategoryData to Asset array
 * @param categories - Array of CategoryData
 * @returns Array of Asset objects
 */
export function categoriesToAssets(categories: CategoryData[]): Asset[] {
  return categories.map(c => categoryToAsset(c, false));
}
