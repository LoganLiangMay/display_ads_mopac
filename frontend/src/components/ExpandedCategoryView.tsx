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
    <div className="bg-white border border-[#e8eaed] rounded-md ml-8 overflow-hidden">
      <div className="text-xs">
        <AdaptivePerformanceTable
          assets={displayedAssets}
          currentSortColumn={sortColumn}
          currentSortDirection={sortDirection}
          onSort={handleSort}
        />
      </div>

      {showMoreButton && (
        <div className="border-t border-[#e8eaed] px-4 py-3">
          <button
            onClick={handleShowMore}
            className="text-sm text-[#1a73e8] hover:underline font-medium"
          >
            Show {hiddenCount} more asset{hiddenCount !== 1 ? 's' : ''}
          </button>
        </div>
      )}
    </div>
  );
}
