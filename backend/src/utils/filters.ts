/**
 * Filters Utility Module
 * Handles filtering logic for assets
 */

import { Asset } from '../../../types/models.js';

/**
 * Filter configuration interface
 */
export interface AssetFilters {
  // Text search filter
  assetText?: string;

  // Dropdown filters
  assetType?: 'Headline' | 'Description';
  campaign?: string;
  adGroup?: string;

  // Range filters
  impressionsMin?: number;
  impressionsMax?: number;
  clicksMin?: number;
  clicksMax?: number;
  ctrMin?: number;
  ctrMax?: number;
  conversionsMin?: number;
  conversionsMax?: number;
  cvrMin?: number;
  cvrMax?: number;
  cpcMin?: number;
  cpcMax?: number;
  costMin?: number;
  costMax?: number;
  revenueMin?: number;
  revenueMax?: number;
  roasMin?: number;
  roasMax?: number;
}

/**
 * Apply filters to assets array
 * @param assets - Array of assets to filter
 * @param filters - Filter configuration object
 * @returns Filtered array of assets
 */
export function applyFilters(assets: Asset[], filters: AssetFilters): Asset[] {
  let filtered = assets;

  // Text search filter (case-insensitive partial match)
  if (filters.assetText) {
    const searchText = filters.assetText.toLowerCase();
    filtered = filtered.filter(asset =>
      asset.assetText.toLowerCase().includes(searchText)
    );
  }

  // Dropdown filters (exact match)
  if (filters.assetType) {
    filtered = filtered.filter(asset => asset.assetType === filters.assetType);
  }

  if (filters.campaign) {
    filtered = filtered.filter(asset => asset.campaign === filters.campaign);
  }

  if (filters.adGroup) {
    filtered = filtered.filter(asset => asset.adGroup === filters.adGroup);
  }

  // Range filters
  filtered = applyRangeFilter(filtered, 'impressions', filters.impressionsMin, filters.impressionsMax);
  filtered = applyRangeFilter(filtered, 'clicks', filters.clicksMin, filters.clicksMax);
  filtered = applyRangeFilter(filtered, 'ctr', filters.ctrMin, filters.ctrMax);
  filtered = applyRangeFilter(filtered, 'conversions', filters.conversionsMin, filters.conversionsMax);
  filtered = applyRangeFilter(filtered, 'cvr', filters.cvrMin, filters.cvrMax);
  filtered = applyRangeFilter(filtered, 'cpc', filters.cpcMin, filters.cpcMax);
  filtered = applyRangeFilter(filtered, 'cost', filters.costMin, filters.costMax);
  filtered = applyRangeFilter(filtered, 'revenue', filters.revenueMin, filters.revenueMax);
  filtered = applyRangeFilter(filtered, 'roas', filters.roasMin, filters.roasMax);

  return filtered;
}

/**
 * Helper function to apply range filter to a numeric field
 * @param assets - Array of assets
 * @param field - Field name to filter on
 * @param min - Minimum value (inclusive)
 * @param max - Maximum value (inclusive)
 * @returns Filtered array
 */
function applyRangeFilter<K extends keyof Asset>(
  assets: Asset[],
  field: K,
  min?: number,
  max?: number
): Asset[] {
  let filtered = assets;

  if (min !== undefined) {
    filtered = filtered.filter(asset => {
      const value = asset[field];
      return typeof value === 'number' && value >= min;
    });
  }

  if (max !== undefined) {
    filtered = filtered.filter(asset => {
      const value = asset[field];
      return typeof value === 'number' && value <= max;
    });
  }

  return filtered;
}
