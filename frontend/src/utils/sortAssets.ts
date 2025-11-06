/**
 * Asset Sorting Utilities
 * Handles sorting logic for all table columns with proper null handling
 */

import type { Asset } from '../types';

export type SortDirection = 'asc' | 'desc';

/**
 * Sorts assets by the specified column and direction
 * Null values are always sorted to the end of the list
 *
 * @param assets - Array of assets to sort
 * @param column - Column key to sort by (e.g., 'impressions', 'ctr', 'text')
 * @param direction - Sort direction ('asc' or 'desc')
 * @returns Sorted array of assets
 */
export function sortAssets(
  assets: Asset[],
  column: keyof Asset,
  direction: SortDirection
): Asset[] {
  return [...assets].sort((a, b) => {
    const aVal = a[column];
    const bVal = b[column];

    // Handle null/undefined values (always sort to end)
    if (aVal === null || aVal === undefined) {
      if (bVal === null || bVal === undefined) return 0;
      return 1; // a is null, put at end
    }
    if (bVal === null || bVal === undefined) {
      return -1; // b is null, put at end
    }

    // Compare values based on type
    let comparison = 0;

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      // String comparison (case-insensitive)
      comparison = aVal.toLowerCase().localeCompare(bVal.toLowerCase());
    } else if (typeof aVal === 'number' && typeof bVal === 'number') {
      // Numeric comparison
      comparison = aVal - bVal;
    } else if (typeof aVal === 'boolean' && typeof bVal === 'boolean') {
      // Boolean comparison
      comparison = aVal === bVal ? 0 : aVal ? 1 : -1;
    } else {
      // Fallback to string comparison
      comparison = String(aVal).localeCompare(String(bVal));
    }

    // Apply sort direction
    return direction === 'asc' ? comparison : -comparison;
  });
}

/**
 * Toggles sort direction
 * @param currentDirection - Current sort direction
 * @returns New sort direction
 */
export function toggleSortDirection(currentDirection: SortDirection): SortDirection {
  return currentDirection === 'asc' ? 'desc' : 'asc';
}

/**
 * Sorts categories by the specified column and direction
 * Identical logic to sortAssets but typed for AggregatedCategory
 * Null values are always sorted to the end of the list
 *
 * @param categories - Array of aggregated categories to sort
 * @param column - Column key to sort by
 * @param direction - Sort direction ('asc' or 'desc')
 * @returns Sorted array of categories
 */
export function sortCategories<T extends Record<string, any>>(
  categories: T[],
  column: string,
  direction: SortDirection
): T[] {
  return [...categories].sort((a, b) => {
    const aVal = a[column];
    const bVal = b[column];

    // Handle null/undefined values (always sort to end)
    if (aVal === null || aVal === undefined) {
      if (bVal === null || bVal === undefined) return 0;
      return 1; // a is null, put at end
    }
    if (bVal === null || bVal === undefined) {
      return -1; // b is null, put at end
    }

    // Compare values based on type
    let comparison = 0;

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      // String comparison (case-insensitive)
      comparison = aVal.toLowerCase().localeCompare(bVal.toLowerCase());
    } else if (typeof aVal === 'number' && typeof bVal === 'number') {
      // Numeric comparison
      comparison = aVal - bVal;
    } else if (typeof aVal === 'boolean' && typeof bVal === 'boolean') {
      // Boolean comparison
      comparison = aVal === bVal ? 0 : aVal ? 1 : -1;
    } else {
      // Fallback to string comparison
      comparison = String(aVal).localeCompare(String(bVal));
    }

    // Apply sort direction
    return direction === 'asc' ? comparison : -comparison;
  });
}
