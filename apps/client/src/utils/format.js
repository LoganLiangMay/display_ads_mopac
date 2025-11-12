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

/**
 * Format delta (percentage change)
 * @param {number} current - Current value
 * @param {number} previous - Previous value
 * @returns {string} Formatted delta string (e.g., "+12.5%" or "-5.2%")
 */
export const formatDelta = (current, previous) => {
  if (current === null || current === undefined || previous === null || previous === undefined) {
    return 'N/A'
  }
  
  if (isNaN(current) || isNaN(previous)) {
    return 'N/A'
  }
  
  if (previous === 0) {
    return current > 0 ? '+∞%' : current < 0 ? '-∞%' : '0%'
  }
  
  const delta = ((current - previous) / previous) * 100
  const sign = delta >= 0 ? '+' : ''
  return `${sign}${delta.toFixed(1)}%`
}

/**
 * Get color class for delta value
 * @param {number} delta - Delta percentage value
 * @returns {string} Tailwind color class
 */
export const getDeltaColor = (delta) => {
  if (delta === null || delta === undefined || isNaN(delta)) {
    return 'text-neutral-500'
  }
  
  if (delta > 0) {
    return 'text-green-600'
  } else if (delta < 0) {
    return 'text-red-600'
  } else {
    return 'text-neutral-500'
  }
}

/**
 * Calculate delta percentage
 * @param {number} current - Current value
 * @param {number} previous - Previous value
 * @returns {number} Delta percentage
 */
export const calculateDelta = (current, previous) => {
  if (current === null || current === undefined || previous === null || previous === undefined) {
    return null
  }
  
  if (isNaN(current) || isNaN(previous)) {
    return null
  }
  
  if (previous === 0) {
    return current > 0 ? Infinity : current < 0 ? -Infinity : 0
  }
  
  return ((current - previous) / previous) * 100
}

