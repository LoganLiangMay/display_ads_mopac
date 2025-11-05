/**
 * Category View Table Component
 * Displays aggregated performance metrics by category
 * Story 3.5.7: Category Aggregation View
 * Story 3.5.8: Expandable Category Drill-Down
 * Story 3.6.3: Added expand/collapse functionality
 */

import React, { useMemo, useCallback } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { ExpandIcon } from './ExpandIcon';
import { ExpandedCategoryView } from './ExpandedCategoryView';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/table';
import { ColumnHeader } from './ColumnHeader';
import { aggregateByCategory } from '../utils/categoryAggregation';
import { getCategoryViewColumns } from '../utils/tableColumns';
import { formatMetricValue } from '../utils/formatMetrics';
import { sortAssets, type SortDirection } from '../utils/sortAssets';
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
  sortColumn = 'assetCount',
  sortDirection = 'desc',
  onSort
}: CategoryViewTableProps) {
  // Access expand/collapse state from context
  const { state, actions } = useAppContext();
  const expandedCategories = state.expandedCategories;

  // Aggregate assets by category
  const aggregatedCategories = useMemo(() => aggregateByCategory(assets), [assets]);

  // Check if any category has rich metrics
  const hasRichMetrics = useMemo(
    () => aggregatedCategories.some(cat => cat.richMetricsCount > 0),
    [aggregatedCategories]
  );

  // Get column configuration
  const columns = useMemo(() => getCategoryViewColumns(hasRichMetrics), [hasRichMetrics]);

  // Transform and sort category rows
  const categoryRows = useMemo(() => {
    const rows = aggregatedCategories.map((cat) => ({
      id: cat.category,
      text: cat.category,
      category: cat.category,
      assetCount: cat.assetCount,
      richMetricsCount: cat.richMetricsCount,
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
    } as Asset & { assetCount: number; richMetricsCount: number }));

    return sortAssets(rows, sortColumn as keyof Asset, sortDirection as SortDirection);
  }, [aggregatedCategories, sortColumn, sortDirection]);

  // Handle expansion toggle
  const handleToggleExpansion = useCallback((category: string) => {
    actions.toggleCategoryExpansion(category);
  }, [actions]);

  // Handle category row click (filter Asset View)
  const handleCategoryClick = useCallback((category: string) => {
    onCategoryClick(category);
  }, [onCategoryClick]);

  // Handle sort
  const handleSort = useCallback((column: string) => {
    if (onSort) {
      onSort(column);
    }
  }, [onSort]);

  // Check if category is expanded
  const isCategoryExpanded = useCallback((category: string) => {
    return expandedCategories.includes(category);
  }, [expandedCategories]);

  // Handle empty state
  if (aggregatedCategories.length === 0) {
    return (
      <EmptyFilterState
        message="No categories match your filters"
        onClearFilters={() => {}}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              {/* Expand icon column */}
              <TableHead className="w-10"></TableHead>

              {columns.map((column) => (
                <TableHead key={column.id} className={column.className}>
                  <ColumnHeader
                    label={column.label}
                    sortKey={column.id}
                    currentSort={sortColumn}
                    currentDirection={sortDirection as 'asc' | 'desc'}
                    onSort={handleSort}
                    align={column.align}
                    tooltip={column.tooltip}
                  />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {categoryRows.map((row) => {
              const isExpanded = isCategoryExpanded(row.category);

              return (
                <React.Fragment key={row.id}>
                  {/* Category row */}
                  <TableRow
                    className="hover:bg-gray-50 cursor-pointer h-16"
                    onClick={() => handleCategoryClick(row.category)}
                  >
                    {/* Expand icon */}
                    <TableCell className="p-0">
                      <ExpandIcon
                        isExpanded={isExpanded}
                        onClick={() => handleToggleExpansion(row.category)}
                      />
                    </TableCell>

                    {/* Category data cells */}
                    {columns.map((column) => {
                      const value = row[column.accessor as keyof typeof row];

                      return (
                        <TableCell
                          key={column.id}
                          className={column.cellClassName}
                        >
                          {column.id === 'category' ? (
                            <div className="flex flex-col gap-0.5">
                              <span className="font-medium">{row.category}</span>
                              {row.richMetricsCount > 0 && row.richMetricsCount < row.assetCount && (
                                <span className="text-xs text-gray-500">
                                  {row.richMetricsCount}/{row.assetCount} with full metrics
                                </span>
                              )}
                            </div>
                          ) : (
                            formatMetricValue(value, column.format)
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>

                  {/* Expanded category view */}
                  {isExpanded && (
                    <TableRow>
                      <TableCell colSpan={columns.length + 1} className="p-4 bg-gray-50">
                        <ExpandedCategoryView
                          category={row.category}
                          assets={assets}
                        />
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <p className="text-sm text-gray-600 flex items-start gap-1 px-1">
        <span>💡</span>
        <span>Click a category row to filter Asset View, or click the arrow to expand and see individual assets</span>
      </p>
    </div>
  );
}
