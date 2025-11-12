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
 * Normalize a single row from Dispatcher API response
 * 
 * Dispatcher returns nested structure:
 * {
 *   "campaign": { "id": "...", "name": "..." },
 *   "metrics": { "impressions": "...", "clicks": "...", "costMicros": "...", "conversions": 0 }
 * }
 * 
 * @param {Object} row - Row from Dispatcher API
 * @param {Array<string>} expectedColumns - Expected column names in order
 * @returns {Object} Normalized row with snake_case keys
 */
function normalizeRow(row, expectedColumns) {
  const normalized = {};
  
  // Debug: Log row structure if metrics are missing
  if (!row.metrics && expectedColumns.some(col => !col.startsWith('campaign_'))) {
    console.error('[DEBUG] normalizeRow: Row missing metrics object', {
      rowKeys: Object.keys(row),
      expectedColumns,
      sampleRow: JSON.stringify(row, null, 2)
    });
  }

  // Extract field values based on expected columns
  for (const column of expectedColumns) {
    let value = null;
    
    // Handle campaign fields
    if (column.startsWith('campaign_')) {
      const fieldName = column.replace('campaign_', '');
      // Dispatcher returns: row.campaign.id, row.campaign.name
      if (row.campaign && row.campaign[fieldName] !== undefined) {
        value = row.campaign[fieldName];
      } else if (row[`campaign.${fieldName}`] !== undefined) {
        value = row[`campaign.${fieldName}`];
      }
    }
    // Handle segments fields (e.g., segments.date)
    else if (column === 'date' || column.startsWith('segments_')) {
      // Dispatcher returns: row.segments.date
      const segmentField = column === 'date' ? 'date' : column.replace('segments_', '');
      if (row.segments && row.segments[segmentField] !== undefined) {
        value = row.segments[segmentField];
      } else if (row[`segments.${segmentField}`] !== undefined) {
        value = row[`segments.${segmentField}`];
      }
    }
    // Handle metrics fields
    else {
      // Map our column names to Dispatcher's camelCase metric names
      const metricMap = {
        'impressions': 'impressions',
        'clicks': 'clicks',
        'ctr': 'ctr',
        'cost_micros': 'costMicros',  // Dispatcher uses camelCase
        'conversions': 'conversions'
      };
      
      const metricKey = metricMap[column] || column;
      
      // Dispatcher returns: row.metrics.impressions, row.metrics.costMicros, etc.
      if (row.metrics && row.metrics[metricKey] !== undefined) {
        value = row.metrics[metricKey];
      } else if (row[`metrics.${metricKey}`] !== undefined) {
        value = row[`metrics.${metricKey}`];
      } else if (row[metricKey] !== undefined) {
        value = row[metricKey];
      } else {
        // Debug: Log when metric is not found
        if (column === 'impressions' || column === 'clicks') {
          console.warn(`[DEBUG] normalizeRow: Metric '${column}' (key: '${metricKey}') not found in row`, {
            availableMetricsKeys: row.metrics ? Object.keys(row.metrics) : null,
            rowKeys: Object.keys(row),
            rowMetrics: row.metrics
          });
        }
      }
      
      // Handle CTR calculation if not present but we have clicks/impressions
      if (column === 'ctr' && value === null && row.metrics) {
        const clicks = parseFloat(row.metrics.clicks || 0);
        const impressions = parseFloat(row.metrics.impressions || 0);
        if (impressions > 0) {
          value = (clicks / impressions) * 100; // CTR as percentage
        } else {
          value = 0;
        }
      }
    }

    // Convert string numbers to numbers for consistency
    if (value !== null && typeof value === 'string' && !isNaN(value) && value !== '') {
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        value = numValue;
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
  // Extract results from Dispatcher API response
  // Dispatcher returns: { results, nextPageToken, totalResults }
  // Each result has structure: { campaign: {...}, metrics: {...} }
  
  const results = googleAdsResponse.results || googleAdsResponse.rows || [];
  const nextPageToken = googleAdsResponse.nextPageToken || googleAdsResponse.next_page_token || null;
  const totalResultsCount = googleAdsResponse.totalResults || 
                           googleAdsResponse.totalResultsCount || 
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

