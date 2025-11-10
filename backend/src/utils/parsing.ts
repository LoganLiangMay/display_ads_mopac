/**
 * Parsing utilities for query parameters and request data
 */

/**
 * Safely parse a float from a string value
 * @param value - String value to parse
 * @returns Parsed float or undefined if invalid/NaN
 */
export function parseFloatSafe(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = parseFloat(value);
  return isNaN(parsed) ? undefined : parsed;
}

/**
 * Safely parse an integer from a string value
 * @param value - String value to parse
 * @returns Parsed integer or undefined if invalid/NaN
 */
export function parseIntSafe(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? undefined : parsed;
}
