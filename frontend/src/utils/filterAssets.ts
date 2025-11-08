import type { Asset, Filter } from '../types';

// Map display metric names to Asset property names
const METRIC_TO_PROPERTY_MAP: Record<string, keyof Asset> = {
  'Impressions': 'impressions',
  'Clicks': 'clicks',
  'Conversions': 'conversions',
  'CTR': 'ctr',
  'CVR': 'cvr',
  'CPC': 'cpc',
  'CPA': 'cpa',
  'Cost/Conv': 'costPerConversion',
  'Rev/Conv': 'revenuePerConversion',
  'Revenue Per Conversion': 'revenuePerConversion',
  'Revenue': 'revenue',
  'Cost': 'cost', // Column label "Cost" maps to "cost" property
  'Spend': 'cost', // Alt: "Spend" also maps to "cost" property
  'ROAS': 'roas',
};

/**
 * Filters assets based on active filters using AND logic.
 * All filters must match for an asset to be included.
 *
 * @param assets - Array of assets to filter
 * @param filters - Array of active filters
 * @returns Filtered array of assets
 *
 * Performance: <100ms for 1000 assets
 */
export function filterAssets(assets: Asset[], filters: Filter[]): Asset[] {
  // No filters = return all assets
  if (filters.length === 0) {
    return assets;
  }

  return assets.filter(asset => {
    // All filters must match (AND logic)
    return filters.every(filter => {
      // Map metric name to Asset property name
      const metricKey = METRIC_TO_PROPERTY_MAP[filter.metric];

      // If metric not found in map, skip this filter (shouldn't happen)
      if (!metricKey) {
        console.warn(`Unknown metric: ${filter.metric}`);
        return true;
      }

      const value = asset[metricKey];

      // Exclude assets with null/undefined values for this metric
      if (value === null || value === undefined) {
        return false;
      }

      // Parse numeric value from potentially formatted string
      const numericValue = typeof value === 'number'
        ? value
        : parseFloat(String(value).replace(/[$,%]/g, '').replace(/,/g, ''));

      // Handle filter.value being either number or string[]
      let filterValue: number;
      if (typeof filter.value === 'number') {
        filterValue = filter.value;
      } else if (Array.isArray(filter.value)) {
        // For array values, take the first element (shouldn't happen with current UI)
        filterValue = parseFloat(String(filter.value[0]));
      } else {
        filterValue = parseFloat(String(filter.value));
      }

      // Skip if we couldn't parse the filter value
      if (isNaN(numericValue) || isNaN(filterValue)) {
        return false;
      }

      // Apply operator comparison
      switch (filter.operator) {
        case '<':
          return numericValue < filterValue;
        case '≤':
          return numericValue <= filterValue;
        case '>':
          return numericValue > filterValue;
        case '≥':
          return numericValue >= filterValue;
        case '=':
          return numericValue === filterValue;
        default:
          return true;
      }
    });
  });
}
