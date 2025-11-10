// Formatting Utilities
// Helper functions for formatting numbers, currency, percentages, etc.

/**
 * Format currency value
 * @param {number} value - Currency value
 * @param {string} currency - Currency code (default: 'USD')
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (value, currency = 'USD') => {
  if (value === null || value === undefined || isNaN(value)) {
    return '$0.00'
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value)
}

/**
 * Format number with commas
 * @param {number} value - Number value
 * @returns {string} Formatted number string
 */
export const formatNumber = (value) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0'
  }
  return new Intl.NumberFormat('en-US').format(value)
}

/**
 * Format percentage
 * @param {number} value - Percentage value (0-100)
 * @param {number} decimals - Number of decimal places (default: 2)
 * @returns {string} Formatted percentage string
 */
export const formatPercentage = (value, decimals = 2) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0%'
  }
  return `${value.toFixed(decimals)}%`
}

/**
 * Format ROAS (Return on Ad Spend)
 * @param {number} value - ROAS value
 * @returns {string} Formatted ROAS string
 */
export const formatROAS = (value) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0.00x'
  }
  return `${value.toFixed(2)}x`
}

