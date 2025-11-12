/**
 * Sorting Utility Module
 * Handles sorting logic for assets
 */

import { Asset } from '../../../types/models.js';

/**
 * Sort direction enum
 */
export type SortDirection = 'asc' | 'desc';

/**
 * Valid sortable field names
 */
export type SortableField = keyof Asset;

/**
 * Apply sorting to assets array
 * @param assets - Array of assets to sort
 * @param sortBy - Field name to sort by
 * @param sortDirection - Sort direction ('asc' or 'desc')
 * @returns Sorted array of assets (does not mutate original)
 */
export function applySorting(
  assets: Asset[],
  sortBy?: SortableField,
  sortDirection: SortDirection = 'asc'
): Asset[] {
  // Return unsorted if no sortBy specified
  if (!sortBy) {
    return assets;
  }

  // Create a copy to avoid mutating original array
  const sorted = [...assets];

  sorted.sort((a, b) => {
    const aValue = a[sortBy];
    const bValue = b[sortBy];

    // Handle null values (sort nulls last for both directions)
    if (aValue === null && bValue === null) return 0;
    if (aValue === null) return 1;
    if (bValue === null) return -1;

    // Compare values based on type
    let comparison = 0;

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      comparison = aValue - bValue;
    } else if (typeof aValue === 'string' && typeof bValue === 'string') {
      comparison = aValue.localeCompare(bValue);
    } else if (Array.isArray(aValue) && Array.isArray(bValue)) {
      // For arrays (like adIds), compare by length
      comparison = aValue.length - bValue.length;
    } else {
      // Fallback: convert to string and compare
      comparison = String(aValue).localeCompare(String(bValue));
    }

    // Reverse comparison for descending order
    return sortDirection === 'desc' ? -comparison : comparison;
  });

  return sorted;
}
