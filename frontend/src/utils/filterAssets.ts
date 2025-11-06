import type { Asset, Filter } from '../types';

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
      // Get the value from the asset based on metric name
      // Convert metric to lowercase to match Asset interface property names
      const metricKey = filter.metric.toLowerCase() as keyof Asset;
      const value = asset[metricKey];

      // Exclude assets with null/undefined values for this metric
      if (value === null || value === undefined) {
        return false;
      }

      // Ensure value is a number for comparison
      const numericValue = typeof value === 'number' ? value : Number(value);

      // Handle filter.value being either number or string[]
      const filterValue = typeof filter.value === 'number'
        ? filter.value
        : Number(filter.value);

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
