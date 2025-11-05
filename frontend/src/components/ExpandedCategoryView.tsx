/**
 * Expanded Category View Component
 * Shows nested table of individual assets when a category is expanded
 * Story 3.5.8: Expandable Category Drill-Down
 */

import React, { useMemo, useState, useCallback } from 'react';
import { AdaptivePerformanceTable } from './AdaptivePerformanceTable';
import type { Asset } from '../types';

interface ExpandedCategoryViewProps {
  category: string;
  assets: Asset[];
  maxInitialRows?: number;
}

export function ExpandedCategoryView({
  category,
  assets,
  maxInitialRows = 10
}: ExpandedCategoryViewProps) {
  const [showAllAssets, setShowAllAssets] = useState(false);
  const [sortColumn, setSortColumn] = useState<string>('efficiency');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Filter assets for this category
  const categoryAssets = useMemo(
    () => assets.filter(a => a.category === category),
    [assets, category]
  );

  // Slice assets for initial view (first N assets)
  const displayedAssets = useMemo(() => {
    if (showAllAssets) {
      return categoryAssets;
    }
    return categoryAssets.slice(0, maxInitialRows);
  }, [categoryAssets, showAllAssets, maxInitialRows]);

  // Calculate how many more assets are hidden
  const hiddenCount = categoryAssets.length - maxInitialRows;
  const showMoreButton = !showAllAssets && hiddenCount > 0;

  // Handle sort
  const handleSort = useCallback((column: string, direction: 'asc' | 'desc') => {
    setSortColumn(column);
    setSortDirection(direction);
  }, []);

  // Handle show more button click
  const handleShowMore = useCallback(() => {
    setShowAllAssets(true);
  }, []);

  return (
    <div className="bg-gray-50 border border-gray-200 rounded ml-5 p-3">
      <div className="overflow-hidden rounded-md border border-gray-200 bg-white">
        <div className="text-xs">
          <AdaptivePerformanceTable
            assets={displayedAssets}
            currentSortColumn={sortColumn}
            currentSortDirection={sortDirection}
            onSort={handleSort}
          />
        </div>
      </div>

      {showMoreButton && (
        <button
          onClick={handleShowMore}
          className="mt-3 text-sm text-blue-600 hover:underline bg-transparent px-3 py-2"
        >
          Show {hiddenCount} more asset{hiddenCount !== 1 ? 's' : ''}
        </button>
      )}
    </div>
  );
}
