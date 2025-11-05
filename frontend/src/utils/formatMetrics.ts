/**
 * Metric Value Formatting Utilities
 * Handles currency, percentage, and number formatting for table display
 */

export type FormatType = 'currency' | 'percentage' | 'number' | 'text';

/**
 * Formats metric values for display in table cells
 * @param value - The numeric value to format (or null for missing data)
 * @param type - The format type (currency, percentage, number)
 * @returns Formatted string ready for display
 */
export function formatMetricValue(
  value: number | null | undefined,
  type: FormatType
): string {
  // Handle null/undefined values
  if (value === null || value === undefined) {
    return '--';
  }

  switch (type) {
    case 'currency':
      // Format as currency: $1,234.56
      return `$${value.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`;

    case 'percentage':
      // Format as percentage: 12.34%
      return `${value.toFixed(2)}%`;

    case 'number':
      // Format as number with commas: 1,234
      return value.toLocaleString('en-US', {
        maximumFractionDigits: 0
      });

    case 'text':
      // Return as-is for text fields
      return value.toString();

    default:
      return value.toString();
  }
}

/**
 * Format currency value
 * @param value - Numeric value or null
 * @returns Formatted currency string (e.g., "$1,234.56" or "--")
 */
export function formatCurrency(value: number | null | undefined): string {
  return formatMetricValue(value, 'currency');
}

/**
 * Format percentage value
 * @param value - Numeric value or null
 * @returns Formatted percentage string (e.g., "12.34%" or "--")
 */
export function formatPercentage(value: number | null | undefined): string {
  return formatMetricValue(value, 'percentage');
}

/**
 * Format number value with commas
 * @param value - Numeric value or null
 * @returns Formatted number string (e.g., "1,234" or "--")
 */
export function formatNumber(value: number | null | undefined): string {
  return formatMetricValue(value, 'number');
}
