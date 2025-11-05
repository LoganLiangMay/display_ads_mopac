/**
 * Category View Table Component
 * Displays aggregated performance metrics by category
 * Story 3.5.7: Category Aggregation View
 */

import React, { useMemo } from 'react';
import { AdaptivePerformanceTable } from './AdaptivePerformanceTable';
import { aggregateByCategory, type AggregatedCategory } from '../utils/categoryAggregation';
import { getCategoryViewColumns } from '../utils/tableColumns';
import EmptyFilterState from './EmptyFilterState';
import type { Asset } from '../types';

interface CategoryViewTableProps {
  assets: Asset[];
  onCategoryClick: (category: string) => void;
  filteredCategory?: string;
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (column: string) => void;
}

export default function CategoryViewTable({
  assets,
  onCategoryClick,
  filteredCategory,
  sortColumn,
  sortDirection,
  onSort
}: CategoryViewTableProps) {
  // Aggregate assets by category (memoized to recalculate only when assets change)
  const aggregatedCategories = useMemo(() => aggregateByCategory(assets), [assets]);

  // Check if any category has rich metrics
  const hasRichMetrics = useMemo(
    () => aggregatedCategories.some(cat => cat.richMetricsCount > 0),
    [aggregatedCategories]
  );

  // Get column configuration for category view
  const columns = useMemo(() => getCategoryViewColumns(hasRichMetrics), [hasRichMetrics]);

  // Transform AggregatedCategory[] to Asset[] format for the table
  // This allows us to reuse AdaptivePerformanceTable component
  const categoryRows = useMemo(() => {
    return aggregatedCategories.map((cat) => {
      // Transform to Asset-like structure with all fields the table expects
      // Include assetCount and richMetricsCount for rich metrics indicator rendering
      return {
        id: cat.category, // Use category name as ID
        text: cat.category, // Not used in category view, but required by Asset interface
        category: cat.category,
        assetCount: cat.assetCount, // Custom field for category view
        richMetricsCount: cat.richMetricsCount, // Custom field for rich metrics indicator
        impressions: cat.impressions,
        opportunities: cat.opportunities,
        efficiency: cat.efficiency,
        hasRichMetrics: cat.richMetricsCount > 0,
        clicks: cat.clicks,
        conversions: cat.conversions,
        ctr: cat.ctr,
        cvr: cat.cvr,
        cpc: cat.cpc,
        cpa: cat.cpa,
        revenue: cat.revenue,
        spend: cat.spend,
        roas: cat.roas
      } as Asset & { assetCount: number; richMetricsCount: number };
    });
  }, [aggregatedCategories]);

  // Handle category row click
  const handleRowClick = (row: Asset) => {
    onCategoryClick(row.category);
  };

  // Handle empty state (no categories or all filtered out)
  if (aggregatedCategories.length === 0) {
    return (
      <EmptyFilterState
        message="No categories match your filters"
        onClearFilters={() => {
          // This will be handled by parent component
          // For now, just show the message
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <AdaptivePerformanceTable
          assets={categoryRows}
          customColumns={columns}
          currentSortColumn={sortColumn || 'assetCount'} // Default sort by # Assets
          currentSortDirection={sortDirection || 'desc'} // Descending (largest first)
          onSort={onSort}
          onRowClick={handleRowClick}
        />
      </div>

      <p className="text-sm text-gray-600 flex items-start gap-1 px-1">
        <span>💡</span>
        <span>Click a category row to filter Asset View by that category</span>
      </p>
    </div>
  );
}
