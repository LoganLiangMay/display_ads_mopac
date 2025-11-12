// Metrics Calculation Utilities
// Functions for calculating metric comparisons and trends

/**
 * Calculate percentage change between two values
 * @param {number} current - Current value
 * @param {number} previous - Previous value
 * @returns {number} Percentage change (positive or negative)
 */
export const calculatePercentageChange = (current, previous) => {
  if (!previous || previous === 0) {
    return null // Can't calculate change if no previous data
  }
  
  const change = ((current - previous) / previous) * 100
  return Math.round(change * 10) / 10 // Round to 1 decimal place
}

/**
 * Determine trend direction based on change
 * @param {number} change - Percentage change
 * @returns {'up' | 'down'} Trend direction
 */
export const getTrendDirection = (change) => {
  if (change === null || change === undefined) {
    return null
  }
  return change >= 0 ? 'up' : 'down'
}

/**
 * Calculate metrics with comparison to previous period
 * @param {Array} currentCampaigns - Current period campaigns
 * @param {Array} previousCampaigns - Previous period campaigns (mock for now)
 * @returns {Object} Metrics with comparisons
 */
export const calculateMetricsWithComparison = (currentCampaigns, previousCampaigns = []) => {
  // Calculate current period metrics
  const currentSpend = currentCampaigns.reduce((sum, c) => sum + (c.spend || 0), 0)
  const currentConversions = currentCampaigns.reduce((sum, c) => sum + (c.conversions || 0), 0)
  const currentClicks = currentCampaigns.reduce((sum, c) => sum + (c.clicks || 0), 0)
  
  // Calculate current ROAS
  const currentRevenue = currentCampaigns.reduce((sum, c) => {
    const revenue = (c.spend || 0) * (c.roas || 0)
    return sum + revenue
  }, 0)
  const currentROAS = currentSpend > 0 ? currentRevenue / currentSpend : 0
  
  // Calculate current CPA
  const currentCPA = currentConversions > 0 ? currentSpend / currentConversions : 0
  
  // Calculate previous period metrics (mock data for now - 10% less)
  const previousSpend = currentSpend * 0.9
  const previousConversions = currentConversions * 0.92
  const previousROAS = currentROAS * 0.87
  const previousCPA = currentCPA * 1.06
  
  // Calculate changes
  const spendChange = calculatePercentageChange(currentSpend, previousSpend)
  const conversionsChange = calculatePercentageChange(currentConversions, previousConversions)
  const roasChange = calculatePercentageChange(currentROAS, previousROAS)
  const cpaChange = calculatePercentageChange(currentCPA, previousCPA)
  
  return {
    totalSpend: {
      value: currentSpend,
      change: spendChange,
      trend: getTrendDirection(spendChange)
    },
    totalConversions: {
      value: currentConversions,
      change: conversionsChange,
      trend: getTrendDirection(conversionsChange)
    },
    averageROAS: {
      value: currentROAS,
      change: roasChange,
      trend: getTrendDirection(roasChange)
    },
    costPerAcquisition: {
      value: currentCPA,
      change: cpaChange,
      trend: getTrendDirection(cpaChange)
    }
  }
}

