/**
 * Query builder for GAQL queries with dynamic date filters
 * 
 * Handles building date filter clauses and injecting them into base queries.
 * Automatically converts preset ranges to finite ranges when segments.date is in SELECT.
 */

/**
 * Check if segments.date is in SELECT clause
 * 
 * @param {string} query - GAQL query string
 * @returns {boolean} True if segments.date is in SELECT clause
 */
function hasDateInSelect(query) {
  return /segments\.date/i.test(query);
}

/**
 * Format date as YYYY-MM-DD
 * 
 * @param {Date} date - Date object
 * @returns {string} Formatted date string
 */
function formatDate(date) {
  return date.toISOString().split('T')[0];
}

/**
 * Convert preset date range to finite date range
 * 
 * @param {string} preset - Preset name (LAST_7_DAYS, LAST_30_DAYS, LAST_90_DAYS)
 * @returns {string} GAQL WHERE clause with finite date range
 */
function convertPresetToFiniteRange(preset) {
  const endDate = new Date();
  const startDate = new Date();
  
  switch (preset) {
    case 'LAST_7_DAYS':
      startDate.setDate(startDate.getDate() - 7);
      break;
    case 'LAST_30_DAYS':
      startDate.setDate(startDate.getDate() - 30);
      break;
    case 'LAST_90_DAYS':
      startDate.setDate(startDate.getDate() - 90);
      break;
    default:
      throw new Error(`Unknown preset: ${preset}`);
  }
  
  return `WHERE segments.date BETWEEN '${formatDate(startDate)}' AND '${formatDate(endDate)}'`;
}

/**
 * Build date filter clause for GAQL query
 * 
 * CRITICAL: If segments.date is in SELECT, MUST use finite range (BETWEEN).
 * Cannot use relative ranges (DURING) when segments.date is in SELECT.
 * 
 * @param {Object|undefined} dateRange - Date range from input
 * @param {boolean} hasDateInSelect - Whether segments.date is in SELECT clause
 * @returns {string} GAQL WHERE clause for date filtering
 */
function buildDateFilter(dateRange, hasDateInSelect) {
  // If no date_range provided, use default
  if (!dateRange) {
    if (hasDateInSelect) {
      // Must use finite range if segments.date is in SELECT
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);
      return `WHERE segments.date BETWEEN '${formatDate(startDate)}' AND '${formatDate(endDate)}'`;
    }
    // Can use relative range if segments.date NOT in SELECT
    return 'WHERE segments.date DURING LAST_7_DAYS';
  }

  // Preset range (e.g., { preset: "LAST_30_DAYS" })
  if (dateRange.preset) {
    const validPresets = ['LAST_7_DAYS', 'LAST_30_DAYS', 'LAST_90_DAYS'];
    if (!validPresets.includes(dateRange.preset)) {
      throw new Error(`Invalid preset: ${dateRange.preset}. Must be one of: ${validPresets.join(', ')}`);
    }
    
    // ALWAYS convert preset to finite range if segments.date is in SELECT
    if (hasDateInSelect) {
      return convertPresetToFiniteRange(dateRange.preset);
    }
    
    // Only use DURING if segments.date is NOT in SELECT
    return `WHERE segments.date DURING ${dateRange.preset}`;
  }

  // Custom date range (e.g., { start_date: "2021-01-01", end_date: "2021-01-07" })
  if (dateRange.start_date || dateRange.end_date) {
    if (!dateRange.start_date) {
      throw new Error('Invalid date_range: start_date required when end_date provided');
    }
    if (!dateRange.end_date) {
      throw new Error('Invalid date_range: end_date required when start_date provided');
    }
    
    // Validate date format (basic check)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dateRange.start_date)) {
      throw new Error(`Invalid start_date format: ${dateRange.start_date}. Must be YYYY-MM-DD`);
    }
    if (!dateRegex.test(dateRange.end_date)) {
      throw new Error(`Invalid end_date format: ${dateRange.end_date}. Must be YYYY-MM-DD`);
    }
    
    return `WHERE segments.date BETWEEN '${dateRange.start_date}' AND '${dateRange.end_date}'`;
  }

  throw new Error('Invalid date_range: must have preset or start_date/end_date');
}

/**
 * Inject date filter into base GAQL query
 * 
 * Removes any existing WHERE clause and adds the date filter.
 * 
 * @param {string} baseQuery - Base query (SELECT/FROM, may have WHERE)
 * @param {Object|undefined} dateRange - Date range from input
 * @returns {string} Complete query with date filter
 */
function injectDateFilter(baseQuery, dateRange) {
  if (!baseQuery || typeof baseQuery !== 'string') {
    throw new Error('baseQuery must be a non-empty string');
  }
  
  // Check if segments.date is in SELECT
  const hasDate = hasDateInSelect(baseQuery);
  
  // Build date filter
  const dateFilter = buildDateFilter(dateRange, hasDate);
  
  // Extract SELECT and FROM clauses (remove existing WHERE if present)
  const queryUpper = baseQuery.toUpperCase();
  const whereIndex = queryUpper.indexOf('WHERE');
  
  let selectFrom;
  if (whereIndex >= 0) {
    // Remove existing WHERE clause
    selectFrom = baseQuery.substring(0, whereIndex).trim();
  } else {
    // No WHERE clause, use entire query
    selectFrom = baseQuery.trim();
  }
  
  // Combine: base query + date filter
  return `${selectFrom}\n${dateFilter}`;
}

module.exports = {
  injectDateFilter,
  buildDateFilter,
  hasDateInSelect,
  convertPresetToFiniteRange,
  formatDate
};

