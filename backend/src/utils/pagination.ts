/**
 * Pagination Utility Module
 * Handles pagination logic for assets
 */

import { Asset } from '../../../types/models.js';

/**
 * Pagination metadata interface
 */
export interface PaginationMetadata {
  currentPage: number;
  totalItems: number;
  totalPages: number;
  itemsPerPage: number;
}

/**
 * Pagination result interface
 */
export interface PaginationResult {
  assets: Asset[];
  pagination: PaginationMetadata;
}

/**
 * Apply pagination to assets array
 * @param assets - Array of assets to paginate (post-filtering and sorting)
 * @param page - Current page number (1-indexed)
 * @param limit - Items per page (default: 50)
 * @returns Paginated subset of assets with metadata
 */
export function applyPagination(
  assets: Asset[],
  page: number = 1,
  limit: number = 50
): PaginationResult {
  const totalItems = assets.length;
  const totalPages = Math.ceil(totalItems / limit);

  // Calculate start and end indices
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;

  // Extract paginated subset
  const paginatedAssets = assets.slice(startIndex, endIndex);

  return {
    assets: paginatedAssets,
    pagination: {
      currentPage: page,
      totalItems,
      totalPages,
      itemsPerPage: limit,
    },
  };
}
