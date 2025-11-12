/**
 * Hardcoded GAQL query templates for Phase 1
 * 
 * These templates are embedded in the Lambda code and will be replaced
 * by DynamoDB-based templates in Phase 2.
 */

/**
 * Hardcoded template for campaign performance
 * 
 * This is the single hardcoded query for Task 5.
 * Additional templates will be added in Task 7.
 * 
 * NOTE: segments.date is included in SELECT when using date filters in WHERE clause.
 * This is required for proper historical data retrieval, especially for REMOVED campaigns.
 * 
 * The WHERE clause is removed - it will be injected dynamically by queryBuilder.js
 * based on the date_range parameter from the input.
 */
const CAMPAIGN_PERFORMANCE_QUERY = 
  'SELECT campaign.id, campaign.name, segments.date, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions ' +
  'FROM campaign';

/**
 * Get GAQL query for a template ID
 * 
 * @param {string} templateId - Template identifier
 * @returns {string|null} GAQL query string or null if template not found
 */
function getQueryForTemplate(templateId) {
  // Phase 1: Hardcoded templates
  if (templateId === 'campaign_performance' || templateId === 'campaign_basic') {
    return CAMPAIGN_PERFORMANCE_QUERY;
  }

  // Template not found
  return null;
}

/**
 * Get column names for a template
 * 
 * Maps GAQL field names to snake_case column names for response
 * 
 * @param {string} templateId - Template identifier
 * @returns {Array<string>|null} Array of column names or null if template not found
 */
function getColumnsForTemplate(templateId) {
  if (templateId === 'campaign_performance' || templateId === 'campaign_basic') {
    return [
      'campaign_id',
      'campaign_name',
      'date',  // segments.date
      'impressions',
      'clicks',
      'ctr',
      'cost_micros',
      'conversions'
    ];
  }

  return null;
}

/**
 * Check if a template exists
 * 
 * @param {string} templateId - Template identifier
 * @returns {boolean} True if template exists
 */
function templateExists(templateId) {
  return getQueryForTemplate(templateId) !== null;
}

module.exports = {
  getQueryForTemplate,
  getColumnsForTemplate,
  templateExists,
  CAMPAIGN_PERFORMANCE_QUERY
};

