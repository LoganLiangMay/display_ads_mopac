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
  'ROAS': 'roas',
  // Dimensions (text-based fields)
  'Campaign': 'campaign',
  'Ad Group': 'adGroup',
  'Ad ID': 'adId',
};

// Text-based operators for dimension filtering
const TEXT_OPERATORS = ['contains', 'does not contain', 'equals', 'does not equal'];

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

  // Debug logging for Ad ID filters
  const adIdFilter = filters.find(f => f.metric === 'Ad ID');
  if (adIdFilter) {
    console.log('[filterAssets] Ad ID filter detected:', adIdFilter);
    console.log('[filterAssets] Sample asset adIds:', assets.slice(0, 5).map(a => ({ id: a.id, adId: a.adId })));
  }

  const result = assets.filter(asset => {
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

      // Check if this is a text-based filter (dimension)
      const isTextFilter = TEXT_OPERATORS.includes(filter.operator);

      if (isTextFilter) {
        // TEXT-BASED FILTERING (Campaign, Ad Group, Ad ID)
        // Remove commas from numbers for comparison (in case they're formatted)
        const textValue = String(value).replace(/,/g, '').toLowerCase();
        const filterText = String(filter.value).replace(/,/g, '').toLowerCase();

        switch (filter.operator) {
          case 'contains':
            return textValue.includes(filterText);
          case 'does not contain':
            return !textValue.includes(filterText);
          case 'equals':
            return textValue === filterText;
          case 'does not equal':
            return textValue !== filterText;
          default:
            return true;
        }
      } else {
        // NUMERIC FILTERING (metrics)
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
      }
    });
  });

  if (adIdFilter) {
    console.log(`[filterAssets] Ad ID filter results: ${result.length} assets matched out of ${assets.length}`);
    console.log('[filterAssets] Matched asset adIds:', result.slice(0, 10).map(a => a.adId));
  }

  return result;
}
