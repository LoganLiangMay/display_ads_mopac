/**
 * Response normalizer for Google Ads API responses
 * 
 * Converts Google Ads API response format to Meridian service contract format
 * with snake_case keys and structured envelope.
 */

/**
 * Convert camelCase to snake_case
 * 
 * @param {string} str - String in camelCase
 * @returns {string} String in snake_case
 */
function toSnakeCase(str) {
  return str.replace(/([A-Z])/g, '_$1').toLowerCase().replace(/^_/, '');
}

/**
 * Normalize a single field value from Google Ads API format
 * 
 * @param {*} value - Field value from Google Ads API
 * @returns {*} Normalized value
 */
function normalizeFieldValue(value) {
  // Handle nested objects
  if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
    const normalized = {};
    for (const [key, val] of Object.entries(value)) {
      normalized[toSnakeCase(key)] = normalizeFieldValue(val);
    }
    return normalized;
  }

  // Handle arrays
  if (Array.isArray(value)) {
    return value.map(normalizeFieldValue);
  }

  // Return primitive values as-is
  return value;
}

/**
 * Normalize a single row from Google Ads API response
 * 
 * @param {Object} row - Row from Google Ads API
 * @param {Array<string>} expectedColumns - Expected column names in order
 * @returns {Object} Normalized row with snake_case keys
 */
function normalizeRow(row, expectedColumns) {
  const normalized = {};

  // Extract field values based on expected columns
  for (const column of expectedColumns) {
    // Map column names back to Google Ads API field paths
    // e.g., 'campaign_id' -> 'campaign.id'
    const fieldPath = column
      .replace(/_/g, '.')
      .replace(/^campaign\./, 'campaign.')
      .replace(/^metrics\./, 'metrics.');

    // Try to find the value in the row
    // Google Ads API returns fields in a nested structure
    let value = null;
    
    // Handle campaign fields
    if (column.startsWith('campaign_')) {
      const fieldName = column.replace('campaign_', '');
      if (row.campaign && row.campaign[fieldName] !== undefined) {
        value = row.campaign[fieldName];
      } else if (row[`campaign.${fieldName}`] !== undefined) {
        value = row[`campaign.${fieldName}`];
      }
    }
    // Handle metrics fields
    else if (column.startsWith('metrics_') || !column.includes('_')) {
      const fieldName = column.replace('metrics_', '');
      if (row.metrics && row.metrics[fieldName] !== undefined) {
        value = row.metrics[fieldName];
      } else if (row[`metrics.${fieldName}`] !== undefined) {
        value = row[`metrics.${fieldName}`];
      } else if (row[fieldName] !== undefined) {
        value = row[fieldName];
      }
    }

    normalized[column] = normalizeFieldValue(value);
  }

  return normalized;
}

/**
 * Normalize Google Ads API response to Meridian service contract format
 * 
 * @param {Object} googleAdsResponse - Response from Google Ads API via Dispatcher
 * @param {Array<string>} columns - Expected column names
 * @returns {Object} Normalized response with columns, rows, and page_info
 */
function normalizeResponse(googleAdsResponse, columns) {
  // Extract results from Google Ads API response
  // The response structure may vary, but typically has:
  // - results: array of rows
  // - nextPageToken: pagination token
  // - totalResultsCount: total number of results
  
  const results = googleAdsResponse.results || googleAdsResponse.rows || [];
  const nextPageToken = googleAdsResponse.nextPageToken || googleAdsResponse.next_page_token || null;
  const totalResultsCount = googleAdsResponse.totalResultsCount || 
                           googleAdsResponse.total_results_count || 
                           results.length;

  // Normalize each row
  const normalizedRows = results.map(row => normalizeRow(row, columns));

  // Build page_info
  const pageInfo = {
    total_results: totalResultsCount,
    page_size: results.length,
    has_next_page: nextPageToken !== null,
    next_page_token: nextPageToken
  };

  return {
    columns,
    rows: normalizedRows,
    page_info: pageInfo
  };
}

module.exports = {
  normalizeResponse,
  normalizeRow,
  toSnakeCase
};

